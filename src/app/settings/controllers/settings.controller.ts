import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Post,
  Delete,
  Param,
} from '@nestjs/common';
import { SettingsService } from '../services/settings.service';
import {
  UpdateSettingsDto,
  UpdateBusinessDto,
  UpdateInvoiceSettingsDto,
  UpdateAiSettingsDto,
  UpdateNotificationsDto,
  UpdateBankingDto,
  TaxZoneDto,
  ShippingRuleDto,
  TaxProviderDto,
} from '../dto/settings.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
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
  async getSettings(@Auth() req: IAuthenticatedRequest) {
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

  @Get('tax-zones')
  @ApiOperation({ summary: 'Get tax zones' })
  @ApiResponse({ status: 200, description: 'Tax zones retrieved' })
  async getTaxZones(@Auth() req: IAuthenticatedRequest) {
    return this.settingsService.getTaxZones(req.user.id);
  }

  @Post('tax-zones')
  @ApiOperation({ summary: 'Add tax zone' })
  @ApiResponse({ status: 201, description: 'Tax zone added' })
  @ApiBody({ type: TaxZoneDto })
  async addTaxZone(
    @Auth() req: IAuthenticatedRequest,
    @Body() taxZone: TaxZoneDto,
  ) {
    return this.settingsService.addTaxZone(req.user.id, taxZone);
  }

  @Patch('tax-zones/:id')
  @ApiOperation({ summary: 'Update tax zone' })
  @ApiResponse({ status: 200, description: 'Tax zone updated' })
  @ApiParam({ name: 'id', description: 'Tax zone ID' })
  async updateTaxZone(
    @Auth() req: IAuthenticatedRequest,
    @Param('id') id: string,
    @Body() taxZone: Partial<TaxZoneDto>,
  ) {
    return this.settingsService.updateTaxZone(req.user.id, id, taxZone);
  }

  @Delete('tax-zones/:id')
  @ApiOperation({ summary: 'Delete tax zone' })
  @ApiResponse({ status: 200, description: 'Tax zone deleted' })
  @ApiParam({ name: 'id', description: 'Tax zone ID' })
  async deleteTaxZone(
    @Auth() req: IAuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.settingsService.deleteTaxZone(req.user.id, id);
  }

  @Get('shipping-rules')
  @ApiOperation({ summary: 'Get shipping rules' })
  @ApiResponse({ status: 200, description: 'Shipping rules retrieved' })
  async getShippingRules(@Auth() req: IAuthenticatedRequest) {
    return this.settingsService.getShippingRules(req.user.id);
  }

  @Post('shipping-rules')
  @ApiOperation({ summary: 'Add shipping rule' })
  @ApiResponse({ status: 201, description: 'Shipping rule added' })
  @ApiBody({ type: ShippingRuleDto })
  async addShippingRule(
    @Auth() req: IAuthenticatedRequest,
    @Body() shippingRule: ShippingRuleDto,
  ) {
    return this.settingsService.addShippingRule(req.user.id, shippingRule);
  }

  @Patch('shipping-rules/:id')
  @ApiOperation({ summary: 'Update shipping rule' })
  @ApiResponse({ status: 200, description: 'Shipping rule updated' })
  @ApiParam({ name: 'id', description: 'Shipping rule ID' })
  async updateShippingRule(
    @Auth() req: IAuthenticatedRequest,
    @Param('id') id: string,
    @Body() shippingRule: Partial<ShippingRuleDto>,
  ) {
    return this.settingsService.updateShippingRule(
      req.user.id,
      id,
      shippingRule,
    );
  }

  @Delete('shipping-rules/:id')
  @ApiOperation({ summary: 'Delete shipping rule' })
  @ApiResponse({ status: 200, description: 'Shipping rule deleted' })
  @ApiParam({ name: 'id', description: 'Shipping rule ID' })
  async deleteShippingRule(
    @Auth() req: IAuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.settingsService.deleteShippingRule(req.user.id, id);
  }

  @Get('tax-provider')
  @ApiOperation({ summary: 'Get tax provider' })
  @ApiResponse({ status: 200, description: 'Tax provider retrieved' })
  async getTaxProvider(@Auth() req: IAuthenticatedRequest) {
    return this.settingsService.getTaxProvider(req.user.id);
  }

  @Post('tax-provider')
  @ApiOperation({ summary: 'Set tax provider' })
  @ApiResponse({ status: 201, description: 'Tax provider set' })
  @ApiBody({ type: TaxProviderDto })
  async setTaxProvider(
    @Auth() req: IAuthenticatedRequest,
    @Body() taxProvider: TaxProviderDto,
  ) {
    return this.settingsService.setTaxProvider(req.user.id, taxProvider);
  }
}
