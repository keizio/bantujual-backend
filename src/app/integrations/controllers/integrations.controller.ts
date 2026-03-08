/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IntegrationsService } from '../services/integrations.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import type { IAuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';

@ApiTags('Integrations')
@ApiBearerAuth('JWT-auth')
@Controller('integrations')
@UseGuards(JwtAuthGuard)
export class IntegrationsController {
  constructor(
    private readonly integrationsService: IntegrationsService,
    private readonly configService: ConfigService,
  ) {}

  @Get('facebook')
  @ApiOperation({ summary: 'Get Facebook OAuth URL for login/connect' })
  @ApiResponse({ status: 200, description: 'Facebook OAuth URL' })
  @UseGuards(JwtAuthGuard)
  getFacebookAuthUrl(@Auth() req?: IAuthenticatedRequest) {
    const clientId = this.configService.get('FACEBOOK_CLIENT_ID');
    const redirectUri = this.configService.get(
      'FACEBOOK_CALLBACK_URL',
      'http://localhost:3000/integrations/facebook/callback',
    );
    const scope = encodeURIComponent(
      'email,pages_show_list,pages_read_engagement,pages_messaging,pages_manage_metadata,instagram_basic,instagram_manage_messages',
    );
    const state = req?.user?.id || 'guest';

    const facebookAuthUrl = `https://www.facebook.com/v25.0/dialog/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&state=${state}`;

    return { url: facebookAuthUrl };
  }

  @Get('facebook/callback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Facebook OAuth callback' })
  @ApiQuery({ name: 'code', required: true })
  @ApiQuery({ name: 'state', required: false })
  @ApiResponse({ status: 200, description: 'Login/Connect successful' })
  @UseGuards(JwtAuthGuard)
  async facebookCallback(
    @Query('code') code: string,
    @Query('state') state: string,
  ) {
    const { userId, url } = await this.integrationsService.handleFacebookOAuth(
      code,
      state,
    );
    return { url: `${url}?userId=${userId}` };
  }

  @Get('instagram')
  @ApiOperation({ summary: 'Get Instagram OAuth URL for login/connect' })
  @ApiResponse({ status: 200, description: 'Instagram OAuth URL' })
  @UseGuards(JwtAuthGuard)
  getInstagramAuthUrl(@Auth() req?: IAuthenticatedRequest) {
    const clientId = this.configService.get('INSTAGRAM_CLIENT_ID');
    const redirectUri = this.configService.get(
      'INSTAGRAM_CALLBACK_URL',
      'http://localhost:3000/integrations/instagram/callback',
    );
    const scope = encodeURIComponent('user_profile,user_media');
    const state = req?.user?.id || 'guest';

    const instagramAuthUrl = `https://api.instagram.com/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code&state=${state}`;

    return { url: instagramAuthUrl };
  }

  @Get('instagram/callback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instagram OAuth callback' })
  @ApiQuery({ name: 'code', required: true })
  @ApiQuery({ name: 'state', required: false })
  @ApiResponse({ status: 200, description: 'Login/Connect successful' })
  @UseGuards(JwtAuthGuard)
  async instagramCallback(
    @Query('code') code: string,
    @Query('state') state: string,
  ) {
    const { userId, url } = await this.integrationsService.handleInstagramOAuth(
      code,
      state,
    );
    return { url: `${url}?userId=${userId}` };
  }

  @Get()
  @ApiOperation({ summary: 'Get all integrations' })
  @ApiResponse({ status: 200, description: 'Integrations retrieved' })
  async findAll(@Auth() req: IAuthenticatedRequest) {
    return this.integrationsService.findAllByUser(req.user.id);
  }

  @Get(':provider')
  @ApiOperation({ summary: 'Get integration by provider' })
  @ApiResponse({ status: 200, description: 'Integration retrieved' })
  @ApiResponse({ status: 404, description: 'Integration not found' })
  @ApiParam({
    name: 'provider',
    description:
      'Provider name (stripe, xendit, midtrans, instagram, whatsapp, twitter)',
  })
  async findOne(
    @Param('provider') provider: string,
    @Auth() req: IAuthenticatedRequest,
  ) {
    return this.integrationsService.findByProvider(provider, req.user.id);
  }

  @Post(':provider/connect')
  @ApiOperation({ summary: 'Connect an integration' })
  @ApiResponse({ status: 201, description: 'Integration connected' })
  @ApiResponse({ status: 400, description: 'Invalid provider or credentials' })
  @ApiParam({ name: 'provider', description: 'Provider name' })
  async connect(
    @Param('provider') provider: string,
    @Auth() req: IAuthenticatedRequest,
    @Body()
    body: {
      accessToken: string;
      refreshToken?: string;
      expiresAt?: string;
      credentials?: Record<string, any>;
    },
  ) {
    return this.integrationsService.connect(req.user.id, provider, {
      accessToken: body.accessToken,
      refreshToken: body.refreshToken,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
      credentials: body.credentials,
    });
  }

  @Post(':provider/disconnect')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Disconnect an integration' })
  @ApiResponse({ status: 200, description: 'Integration disconnected' })
  @ApiParam({ name: 'provider', description: 'Provider name' })
  async disconnect(
    @Param('provider') provider: string,
    @Auth() req: IAuthenticatedRequest,
  ) {
    await this.integrationsService.disconnect(provider, req.user.id);
    return { message: 'Disconnected successfully' };
  }

  @Post(':provider/sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync integration data' })
  @ApiResponse({ status: 200, description: 'Integration synced' })
  @ApiParam({ name: 'provider', description: 'Provider name' })
  async sync(
    @Param('provider') provider: string,
    @Auth() req: IAuthenticatedRequest,
  ) {
    return this.integrationsService.sync(provider, req.user.id);
  }
}
