import {
  Controller,
  Get,
  Patch,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common';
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

@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async getSettings(@Request() req: any) {
    return this.settingsService.getSettings(req.user.id);
  }

  @Patch()
  async updateSettings(
    @Request() req: any,
    @Body() updateSettingsDto: UpdateSettingsDto,
  ) {
    return this.settingsService.updateSettings(req.user.id, updateSettingsDto);
  }

  @Patch('business')
  async updateBusiness(
    @Request() req: any,
    @Body() business: UpdateBusinessDto,
  ) {
    return this.settingsService.updateBusiness(req.user.id, business);
  }

  @Patch('invoice')
  async updateInvoiceSettings(
    @Request() req: any,
    @Body() invoice: UpdateInvoiceSettingsDto,
  ) {
    return this.settingsService.updateInvoiceSettings(req.user.id, invoice);
  }

  @Patch('ai')
  async updateAiSettings(@Request() req: any, @Body() ai: UpdateAiSettingsDto) {
    return this.settingsService.updateAiSettings(req.user.id, ai);
  }

  @Patch('notifications')
  async updateNotifications(
    @Request() req: any,
    @Body() notifications: UpdateNotificationsDto,
  ) {
    return this.settingsService.updateNotifications(req.user.id, notifications);
  }

  @Patch('banking')
  async updateBanking(@Request() req: any, @Body() banking: UpdateBankingDto) {
    return this.settingsService.updateBanking(req.user.id, banking);
  }
}
