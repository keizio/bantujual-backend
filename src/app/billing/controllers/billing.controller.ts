import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { BillingService } from '../services/billing.service';
import {
  CreateSubscriptionDto,
  CancelSubscriptionDto,
  CreatePaymentMethodDto,
  CreatePaymentSubscriptionDto,
  CreatePaymentLinkDto,
  SavePaymentMethodDto,
} from '../dto/billing.dto';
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

@ApiTags('Billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('plans')
  @ApiOperation({ summary: 'Get available subscription plans' })
  @ApiResponse({ status: 200, description: 'Plans retrieved' })
  async getPlans() {
    return this.billingService.getPlans();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('subscription')
  @ApiOperation({ summary: 'Get current subscription' })
  @ApiResponse({ status: 200, description: 'Subscription retrieved' })
  @ApiResponse({ status: 404, description: 'No subscription found' })
  async getCurrentSubscription(@Auth() req: IAuthenticatedRequest) {
    return this.billingService.getCurrentSubscription(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription')
  @ApiOperation({ summary: 'Create or change subscription' })
  @ApiResponse({ status: 201, description: 'Subscription created' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiBody({ type: CreateSubscriptionDto })
  async createSubscription(
    @Auth() req: IAuthenticatedRequest,
    @Body() dto: CreateSubscriptionDto,
  ) {
    return this.billingService.createOrUpdateSubscription(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription/cancel')
  @ApiOperation({ summary: 'Cancel subscription' })
  @ApiResponse({ status: 200, description: 'Subscription cancelled' })
  @ApiResponse({ status: 404, description: 'No subscription found' })
  @ApiBody({ type: CancelSubscriptionDto })
  async cancelSubscription(
    @Auth() req: IAuthenticatedRequest,
    @Body() dto: CancelSubscriptionDto,
  ) {
    return this.billingService.cancelSubscription(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription/reactivate')
  @ApiOperation({ summary: 'Reactivate subscription' })
  @ApiResponse({ status: 200, description: 'Subscription reactivated' })
  @ApiResponse({ status: 404, description: 'No subscription found' })
  async reactivateSubscription(@Auth() req: IAuthenticatedRequest) {
    return this.billingService.reactivateSubscription(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('history')
  @ApiOperation({ summary: 'Get subscription history' })
  @ApiResponse({ status: 200, description: 'History retrieved' })
  async getSubscriptionHistory(@Auth() req: IAuthenticatedRequest) {
    return this.billingService.getSubscriptionHistory(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('payment-methods')
  @ApiOperation({ summary: 'Get payment methods' })
  @ApiResponse({ status: 200, description: 'Payment methods retrieved' })
  async getPaymentMethods(@Auth() req: IAuthenticatedRequest) {
    return this.billingService.getPaymentMethods(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('payment-methods')
  @ApiOperation({ summary: 'Add payment method' })
  @ApiResponse({ status: 201, description: 'Payment method added' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiBody({ type: CreatePaymentMethodDto })
  async addPaymentMethod(
    @Auth() req: IAuthenticatedRequest,
    @Body() dto: CreatePaymentMethodDto,
  ) {
    return this.billingService.addPaymentMethod(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Delete('payment-methods/:id')
  @ApiOperation({ summary: 'Remove payment method' })
  @ApiResponse({ status: 200, description: 'Payment method removed' })
  @ApiResponse({ status: 404, description: 'Payment method not found' })
  @ApiParam({ name: 'id', description: 'Payment method ID' })
  async removePaymentMethod(
    @Auth() req: IAuthenticatedRequest,
    @Param('id') id: string,
  ) {
    await this.billingService.removePaymentMethod(req.user.id, id);
    return { message: 'Payment method removed successfully' };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Patch('payment-methods/:id/default')
  @ApiOperation({ summary: 'Set default payment method' })
  @ApiResponse({ status: 200, description: 'Default payment method updated' })
  @ApiResponse({ status: 404, description: 'Payment method not found' })
  @ApiParam({ name: 'id', description: 'Payment method ID' })
  async setDefaultPaymentMethod(
    @Auth() req: IAuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.billingService.setDefaultPaymentMethod(req.user.id, id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription/payment')
  @ApiOperation({ summary: 'Create subscription via Xendit or Midtrans' })
  @ApiResponse({ status: 201, description: 'Payment subscription created' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiBody({ type: CreatePaymentSubscriptionDto })
  async createPaymentSubscription(
    @Auth() req: IAuthenticatedRequest,
    @Body() dto: CreatePaymentSubscriptionDto,
  ) {
    return this.billingService.createPaymentSubscription(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription/payment/cancel')
  @ApiOperation({ summary: 'Cancel payment subscription (Xendit/Midtrans)' })
  @ApiResponse({ status: 200, description: 'Subscription cancelled' })
  @ApiResponse({ status: 404, description: 'No subscription found' })
  async cancelPaymentSubscription(@Auth() req: IAuthenticatedRequest) {
    return this.billingService.cancelPaymentSubscription(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription/payment/pause')
  @ApiOperation({ summary: 'Pause payment subscription (Xendit/Midtrans)' })
  @ApiResponse({ status: 200, description: 'Subscription paused' })
  @ApiResponse({ status: 404, description: 'No subscription found' })
  async pausePaymentSubscription(@Auth() req: IAuthenticatedRequest) {
    return this.billingService.pausePaymentSubscription(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription/payment/resume')
  @ApiOperation({ summary: 'Resume payment subscription (Xendit/Midtrans)' })
  @ApiResponse({ status: 200, description: 'Subscription resumed' })
  @ApiResponse({ status: 404, description: 'No subscription found' })
  async resumePaymentSubscription(@Auth() req: IAuthenticatedRequest) {
    return this.billingService.resumePaymentSubscription(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('subscription/payment-link')
  @ApiOperation({ summary: 'Create payment link for subscription' })
  @ApiResponse({ status: 201, description: 'Payment link created' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiBody({ type: CreatePaymentLinkDto })
  async createPaymentLink(
    @Auth() req: IAuthenticatedRequest,
    @Body() dto: CreatePaymentLinkDto,
  ) {
    return this.billingService.createPaymentLink(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('payment-methods/save')
  @ApiOperation({ summary: 'Save payment method for future use' })
  @ApiResponse({ status: 201, description: 'Payment method saved' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiBody({ type: SavePaymentMethodDto })
  async savePaymentMethod(
    @Auth() req: IAuthenticatedRequest,
    @Body() dto: SavePaymentMethodDto,
  ) {
    return this.billingService.savePaymentMethod(req.user.id, dto);
  }
}
