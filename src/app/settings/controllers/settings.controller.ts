import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from '../services/settings.service';
import {
  UpdateSettingsDto,
  UpdateBusinessDto,
  UpdateInvoiceSettingsDto,
  UpdateAiSettingsDto,
  UpdateNotificationsDto,
  UpdateBankingDto,
} from '../dto/settings.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import type { IAuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';

@ApiTags('Settings')
@ApiBearerAuth('JWT-auth')
@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved' })
  async getSettings(@Auth() req) {
    return this.settingsService.getSettings(req.user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Update all settings' })
  @ApiResponse({ status: 200, description: 'Settings updated' })
  @ApiBody({ type: UpdateSettingsDto })
  async updateSettings(
    @Auth() req: IAuthenticatedRequest,
    @Body() updateSettingsDto: UpdateSettingsDto,
  ) {
    return this.settingsService.updateSettings(req.user.id, updateSettingsDto);
  }

  @Patch('business')
  @ApiOperation({ summary: 'Update business information' })
  @ApiResponse({ status: 200, description: 'Business info updated' })
  @ApiBody({ type: UpdateBusinessDto })
  async updateBusiness(
    @Auth() req: IAuthenticatedRequest,
    @Body() business: UpdateBusinessDto,
  ) {
    return this.settingsService.updateBusiness(req.user.id, business);
  }

  @Patch('invoice')
  @ApiOperation({ summary: 'Update invoice settings' })
  @ApiResponse({ status: 200, description: 'Invoice settings updated' })
  @ApiBody({ type: UpdateInvoiceSettingsDto })
  async updateInvoiceSettings(
    @Auth() req: IAuthenticatedRequest,
    @Body() invoice: UpdateInvoiceSettingsDto,
  ) {
    return this.settingsService.updateInvoiceSettings(req.user.id, invoice);
  }

  @Patch('ai')
  @ApiOperation({ summary: 'Update AI settings' })
  @ApiResponse({ status: 200, description: 'AI settings updated' })
  @ApiBody({ type: UpdateAiSettingsDto })
  async updateAiSettings(
    @Auth() req: IAuthenticatedRequest,
    @Body() ai: UpdateAiSettingsDto,
  ) {
    return this.settingsService.updateAiSettings(req.user.id, ai);
  }

  @Patch('notifications')
  @ApiOperation({ summary: 'Update notification settings' })
  @ApiResponse({ status: 200, description: 'Notification settings updated' })
  @ApiBody({ type: UpdateNotificationsDto })
  async updateNotifications(
    @Auth() req: IAuthenticatedRequest,
    @Body() notifications: UpdateNotificationsDto,
  ) {
    return this.settingsService.updateNotifications(req.user.id, notifications);
  }

  @Patch('banking')
  @ApiOperation({ summary: 'Update banking information' })
  @ApiResponse({ status: 200, description: 'Banking info updated' })
  @ApiBody({ type: UpdateBankingDto })
  async updateBanking(
    @Auth() req: IAuthenticatedRequest,
    @Body() banking: UpdateBankingDto,
  ) {
    return this.settingsService.updateBanking(req.user.id, banking);
  }
}
