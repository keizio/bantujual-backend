import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { IntegrationsService } from '../services/integrations.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import type { IAuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';

@ApiTags('Integrations')
@ApiBearerAuth('JWT-auth')
@Controller('integrations')
@UseGuards(JwtAuthGuard)
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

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
