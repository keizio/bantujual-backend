/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Integration } from '../entities/integration.entity';
import { UsersService } from '../../users/services/users.service';

interface FacebookTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface FacebookUserInfo {
  id: string;
  email: string;
  name: string;
}

interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
  perms?: string[];
}

interface FacebookPagesResponse {
  data: FacebookPage[];
  paging?: {
    cursors: {
      before: string;
      after: string;
    };
  };
}

interface InstagramTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface InstagramUserInfo {
  id: string;
  username: string;
  name: string;
  account_type: string;
}

@Injectable()
export class IntegrationsService {
  constructor(
    @InjectRepository(Integration)
    private integrationRepository: Repository<Integration>,
    private configService: ConfigService,
    private usersService: UsersService,
  ) {}

  async findAllByUser(userId: string): Promise<Integration[]> {
    return this.integrationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByProvider(
    provider: string,
    userId: string,
  ): Promise<Integration | null> {
    return this.integrationRepository.findOne({
      where: { provider: provider as any, userId },
    });
  }

  async findByPlatformUserId(
    provider: 'instagram' | 'facebook',
    platformUserId: string,
  ): Promise<Integration | null> {
    const integrations = await this.integrationRepository
      .createQueryBuilder('integration')
      .where('integration.provider = :provider', { provider })
      .andWhere('integration.status = :status', { status: 'connected' })
      .getMany();

    for (const integration of integrations) {
      const creds = integration.credentials as Record<string, any> | null;
      if (creds) {
        if (
          provider === 'instagram' &&
          creds.instagramUserId === platformUserId
        ) {
          return integration;
        }
        if (provider === 'facebook') {
          if (creds.facebookUserId === platformUserId) {
            return integration;
          }
          const pages = creds.facebookPages as
            | Array<{ id: string; accessToken: string }>
            | undefined;
          if (pages?.some((page) => page.id === platformUserId)) {
            return integration;
          }
        }
      }
    }

    return null;
  }

  async connect(
    userId: string,
    provider: string,
    data: {
      accessToken: string;
      refreshToken?: string;
      expiresAt?: Date;
      credentials?: Record<string, any>;
    },
  ): Promise<Integration> {
    let integration = await this.findByProvider(provider, userId);

    if (integration) {
      integration.accessToken = data.accessToken;
      if (data.refreshToken) integration.refreshToken = data.refreshToken;
      if (data.expiresAt) integration.expiresAt = data.expiresAt;
      if (data.credentials) integration.credentials = data.credentials;
      integration.status = 'connected';
    } else {
      integration = this.integrationRepository.create({
        userId,
        provider: provider as any,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresAt: data.expiresAt,
        credentials: data.credentials,
        status: 'connected',
      });
    }

    return this.integrationRepository.save(integration);
  }

  async disconnect(provider: string, userId: string): Promise<void> {
    const integration = await this.findByProvider(provider, userId);
    if (!integration) {
      throw new NotFoundException('Integration not found');
    }

    integration.status = 'disconnected';
    integration.accessToken = '';
    integration.refreshToken = '';
    await this.integrationRepository.save(integration);
  }

  async sync(provider: string, userId: string): Promise<Integration> {
    const integration = await this.findByProvider(provider, userId);
    if (!integration) {
      throw new NotFoundException('Integration not found');
    }

    integration.lastSyncAt = new Date();
    return this.integrationRepository.save(integration);
  }

  async handleFacebookOAuth(
    code: string,
    state: string,
  ): Promise<{ userId: string; url: string }> {
    const clientId = this.configService.get('FACEBOOK_CLIENT_ID');
    const clientSecret = this.configService.get('FACEBOOK_CLIENT_SECRET');
    const redirectUri = this.configService.get(
      'FACEBOOK_CALLBACK_URL',
      'http://localhost:3000/integrations/facebook/callback',
    );

    if (!clientId || !clientSecret) {
      throw new BadRequestException('Facebook OAuth not configured');
    }

    const tokenResponse = await fetch(
      'https://graph.facebook.com/v18.0/oauth/access_token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          code,
        }),
      },
    );

    const tokens = (await tokenResponse.json()) as FacebookTokenResponse;

    if (!tokens.access_token) {
      throw new BadRequestException('Failed to get Facebook access token');
    }

    const userResponse = await fetch(
      'https://graph.facebook.com/me?fields=id,name,email',
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      },
    );

    const facebookUser = (await userResponse.json()) as FacebookUserInfo;

    let userId = state !== 'guest' ? state : null;
    let user;

    if (userId) {
      user = await this.usersService.findById(userId);
      if (user) {
        user.facebookId = facebookUser.id;
        await this.usersService.updateProfile(user.id, {
          facebookId: facebookUser.id,
        } as any);
      }
    } else {
      user = await this.usersService.findByFacebookId(facebookUser.id);
      if (!user && facebookUser.email) {
        const existingUser = await this.usersService.findByEmail(
          facebookUser.email,
        );
        if (existingUser) {
          existingUser.facebookId = facebookUser.id;
          await this.usersService.updateProfile(existingUser.id, {
            facebookId: facebookUser.id,
          } as any);
          user = existingUser;
        } else {
          user = await this.usersService.create({
            email: facebookUser.email,
            firstName: facebookUser.name.split(' ')[0],
            lastName: facebookUser.name.split(' ').slice(1).join(' ') || '',
            facebookId: facebookUser.id,
          });
        }
      }
      userId = user?.id;
    }

    const pagesResponse = await fetch(
      'https://graph.facebook.com/me/accounts?fields=id,name,access_token,perms&limit=100',
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      },
    );

    const pagesData = (await pagesResponse.json()) as FacebookPagesResponse;
    const pages = pagesData.data || [];

    await this.connect(userId!, 'facebook', {
      accessToken: tokens.access_token,
      credentials: {
        facebookUserId: facebookUser.id,
        facebookUserName: facebookUser.name,
        facebookPages: pages.map((page) => ({
          id: page.id,
          name: page.name,
          accessToken: page.access_token,
          perms: page.perms,
        })),
      },
    });

    const appUrl = this.configService.get('APP_URL', 'http://localhost:3000');
    return { userId: userId!, url: `${appUrl}/integrations/facebook/success` };
  }

  async handleInstagramOAuth(
    code: string,
    state: string,
  ): Promise<{ userId: string; url: string }> {
    const clientId = this.configService.get('INSTAGRAM_CLIENT_ID');
    const clientSecret = this.configService.get('INSTAGRAM_CLIENT_SECRET');
    const redirectUri = this.configService.get(
      'INSTAGRAM_CALLBACK_URL',
      'http://localhost:3000/integrations/instagram/callback',
    );

    if (!clientId || !clientSecret) {
      throw new BadRequestException('Instagram OAuth not configured');
    }

    const tokenResponse = await fetch(
      'https://api.instagram.com/oauth/access_token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
          code,
        }),
      },
    );

    const tokens = (await tokenResponse.json()) as InstagramTokenResponse;

    if (!tokens.access_token) {
      throw new BadRequestException('Failed to get Instagram access token');
    }

    const userResponse = await fetch(
      `https://graph.instagram.com/me?fields=id,username,account_type&access_token=${tokens.access_token}`,
    );

    const instagramUser = (await userResponse.json()) as InstagramUserInfo;

    let userId = state !== 'guest' ? state : null;
    let user;

    if (userId) {
      user = await this.usersService.findById(userId);
      if (user) {
        user.instagramId = instagramUser.id;
        await this.usersService.updateProfile(user.id, {
          instagramId: instagramUser.id,
        } as any);
      }
    } else {
      user = await this.usersService.findByInstagramId(instagramUser.id);
      if (!user) {
        user = await this.usersService.create({
          email: `${instagramUser.username}@instagram.local`,
          firstName: instagramUser.username,
          lastName: '',
          instagramId: instagramUser.id,
        });
      }
      userId = user?.id;
    }

    await this.connect(userId!, 'instagram', {
      accessToken: tokens.access_token,
      credentials: {
        instagramUserId: instagramUser.id,
        instagramUsername: instagramUser.username,
        accountType: instagramUser.account_type,
      },
    });

    const appUrl = this.configService.get('APP_URL', 'http://localhost:3000');
    return { userId: userId!, url: `${appUrl}/integrations/instagram/success` };
  }
}
