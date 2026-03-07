import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { IntegrationsService } from '../services/integrations.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('integrations')
@UseGuards(JwtAuthGuard)
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Get()
  async findAll(@Request() req: any) {
    return this.integrationsService.findAllByUser(req.user.id);
  }

  @Get(':provider')
  async findOne(@Param('provider') provider: string, @Request() req: any) {
    return this.integrationsService.findByProvider(provider, req.user.id);
  }

  @Post(':provider/connect')
  async connect(
    @Param('provider') provider: string,
    @Request() req: any,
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
  async disconnect(@Param('provider') provider: string, @Request() req: any) {
    await this.integrationsService.disconnect(provider, req.user.id);
    return { message: 'Disconnected successfully' };
  }

  @Post(':provider/sync')
  @HttpCode(HttpStatus.OK)
  async sync(@Param('provider') provider: string, @Request() req: any) {
    return this.integrationsService.sync(provider, req.user.id);
  }
}
