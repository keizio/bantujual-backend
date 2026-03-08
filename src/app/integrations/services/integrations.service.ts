/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Integration } from '../entities/integration.entity';
import { UsersService } from '../../users/services/users.service';

const GRAPH_API_VERSION = 'v25.0';
const GRAPH_API_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

interface FacebookTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  error?: { message: string; type: string; code: number };
}

interface FacebookUserInfo {
  id: string;
  email: string;
  name: string;
  error?: { message: string; type: string; code: number };
}

interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
  category?: string;
  perms?: string[];
}

interface FacebookPagesResponse {
  data: FacebookPage[];
  paging?: {
    cursors: {
      before: string;
      after: string;
    };
    next?: string;
  };
  error?: { message: string; type: string; code: number };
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
  private readonly logger = new Logger(IntegrationsService.name);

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

  /**
   * Exchange a short-lived token for a long-lived token (~60 days).
   * Page tokens derived from long-lived user tokens are automatically long-lived.
   */
  private async exchangeForLongLivedToken(
    shortLivedToken: string,
    clientId: string,
    clientSecret: string,
  ): Promise<string> {
    const url = new URL(`${GRAPH_API_BASE}/oauth/access_token`);
    url.searchParams.set('grant_type', 'fb_exchange_token');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('client_secret', clientSecret);
    url.searchParams.set('fb_exchange_token', shortLivedToken);

    const response = await fetch(url.toString());
    const data = (await response.json()) as FacebookTokenResponse;

    if (data.error || !data.access_token) {
      this.logger.warn(
        `Failed to exchange for long-lived token: ${data.error?.message ?? 'unknown error'}`,
      );
      return shortLivedToken;
    }

    this.logger.log(
      `Exchanged for long-lived token (expires in ${data.expires_in}s)`,
    );
    return data.access_token;
  }

  /**
   * Fetch all Facebook Pages the user manages, handling pagination.
   */
  private async fetchAllFacebookPages(
    accessToken: string,
  ): Promise<FacebookPage[]> {
    const allPages: FacebookPage[] = [];
    let url: string | null =
      `${GRAPH_API_BASE}/me/accounts?fields=id,name,access_token,category,perms&limit=100`;

    while (url) {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const data = (await response.json()) as FacebookPagesResponse;

      if (data.error) {
        this.logger.error(
          `Failed to fetch Facebook pages: ${data.error.message} (code: ${data.error.code})`,
        );
        break;
      }

      if (data.data && data.data.length > 0) {
        allPages.push(...data.data);
        this.logger.log(
          `Fetched ${data.data.length} pages (total: ${allPages.length})`,
        );
      }

      url = data.paging?.next ?? null;
    }

    return allPages;
  }

  /**
   * Subscribe a Facebook Page to the app's webhooks so Messenger events are received.
   */
  private async subscribePageToWebhooks(
    pageId: string,
    pageAccessToken: string,
  ): Promise<boolean> {
    try {
      const response = await fetch(
        `${GRAPH_API_BASE}/${pageId}/subscribed_apps`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${pageAccessToken}`,
          },
          body: JSON.stringify({
            subscribed_fields: [
              'messages',
              'messaging_postbacks',
              'messaging_optins',
            ],
          }),
        },
      );

      const data = (await response.json()) as {
        success?: boolean;
        error?: { message: string };
      };

      if (data.success) {
        this.logger.log(`Subscribed page ${pageId} to webhooks`);
        return true;
      }

      this.logger.warn(
        `Failed to subscribe page ${pageId}: ${data.error?.message ?? 'unknown error'}`,
      );
      return false;
    } catch (error) {
      this.logger.error(
        `Error subscribing page ${pageId} to webhooks: ${error}`,
      );
      return false;
    }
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

    // Step 1: Exchange authorization code for a short-lived access token
    const tokenResponse = await fetch(`${GRAPH_API_BASE}/oauth/access_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        code,
      }),
    });

    const tokens = (await tokenResponse.json()) as FacebookTokenResponse;

    if (tokens.error || !tokens.access_token) {
      this.logger.error(
        `Facebook token exchange failed: ${tokens.error?.message ?? 'no access_token returned'}`,
      );
      throw new BadRequestException(
        `Failed to get Facebook access token: ${tokens.error?.message ?? 'unknown error'}`,
      );
    }

    // Step 2: Exchange for a long-lived token (~60 days)
    // Page tokens derived from long-lived user tokens are automatically long-lived
    const longLivedToken = await this.exchangeForLongLivedToken(
      tokens.access_token,
      clientId,
      clientSecret,
    );

    // Step 3: Fetch user info
    const userResponse = await fetch(
      `${GRAPH_API_BASE}/me?fields=id,name,email`,
      {
        headers: { Authorization: `Bearer ${longLivedToken}` },
      },
    );

    const facebookUser = (await userResponse.json()) as FacebookUserInfo;

    if (facebookUser.error || !facebookUser.id) {
      this.logger.error(
        `Failed to fetch Facebook user info: ${facebookUser.error?.message ?? 'no user ID'}`,
      );
      throw new BadRequestException('Failed to fetch Facebook user info');
    }

    this.logger.log(`Facebook user: ${facebookUser.name} (${facebookUser.id})`);

    // Step 4: Link or create user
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

    // Step 5: Fetch all Facebook Pages with pagination
    const pages = await this.fetchAllFacebookPages(longLivedToken);

    if (pages.length === 0) {
      this.logger.warn(
        `No Facebook Pages found for user ${facebookUser.id}. ` +
          'Ensure the user has admin/editor role on at least one Page and ' +
          'granted pages_show_list permission.',
      );
    } else {
      this.logger.log(
        `Found ${pages.length} Facebook Page(s) for user ${facebookUser.id}`,
      );
    }

    // Step 6: Subscribe each page to webhooks for Messenger events
    const subscribedPages: Array<{
      id: string;
      name: string;
      accessToken: string;
      category?: string;
      perms?: string[];
      subscribedToWebhooks: boolean;
    }> = [];

    for (const page of pages) {
      const subscribed = await this.subscribePageToWebhooks(
        page.id,
        page.access_token,
      );

      subscribedPages.push({
        id: page.id,
        name: page.name,
        accessToken: page.access_token,
        category: page.category,
        perms: page.perms,
        subscribedToWebhooks: subscribed,
      });
    }

    // Step 7: Store integration with long-lived token and page data
    await this.connect(userId!, 'facebook', {
      accessToken: longLivedToken,
      credentials: {
        facebookUserId: facebookUser.id,
        facebookUserName: facebookUser.name,
        facebookPages: subscribedPages,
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
