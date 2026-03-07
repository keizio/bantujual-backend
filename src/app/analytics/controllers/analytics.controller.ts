import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { AnalyticsService } from '../services/analytics.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  async getDashboard(@Request() req: any) {
    return this.analyticsService.getDashboard(req.user.id);
  }

  @Get('revenue')
  async getRevenue(@Request() req: any, @Query('period') period: string) {
    return this.analyticsService.getRevenue(req.user.id, period);
  }

  @Get('leads')
  async getLeadAnalytics(@Request() req: any) {
    return this.analyticsService.getLeadAnalytics(req.user.id);
  }

  @Get('invoices')
  async getInvoiceAnalytics(@Request() req: any) {
    return this.analyticsService.getInvoiceAnalytics(req.user.id);
  }

  @Get('ai-insights')
  async getAiInsights(@Request() req: any) {
    return this.analyticsService.getAiInsights(req.user.id);
  }
}
