import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AnalyticsService } from '../services/analytics.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('Analytics')
@ApiBearerAuth('JWT-auth')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard analytics' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved' })
  async getDashboard(@Auth() req) {
    return this.analyticsService.getDashboard(req.user.id);
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Get revenue analytics' })
  @ApiResponse({ status: 200, description: 'Revenue data retrieved' })
  @ApiQuery({
    name: 'period',
    required: false,
    description: 'Time period (e.g., 7d, 30d, 90d, 1y)',
  })
  async getRevenue(@Auth() req, @Query('period') period: string) {
    return this.analyticsService.getRevenue(req.user.id, period);
  }

  @Get('leads')
  @ApiOperation({ summary: 'Get lead analytics' })
  @ApiResponse({ status: 200, description: 'Lead analytics retrieved' })
  async getLeadAnalytics(@Auth() req) {
    return this.analyticsService.getLeadAnalytics(req.user.id);
  }

  @Get('invoices')
  @ApiOperation({ summary: 'Get invoice analytics' })
  @ApiResponse({ status: 200, description: 'Invoice analytics retrieved' })
  async getInvoiceAnalytics(@Auth() req) {
    return this.analyticsService.getInvoiceAnalytics(req.user.id);
  }

  @Get('ai-insights')
  @ApiOperation({ summary: 'Get AI insights' })
  @ApiResponse({ status: 200, description: 'AI insights retrieved' })
  async getAiInsights(@Auth() req) {
    return this.analyticsService.getAiInsights(req.user.id);
  }
}
