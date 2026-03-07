import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LeadsService } from '../services/leads.service';
import {
  UpdateLeadDto,
  UpdateLeadStatusDto,
  CreateInteractionDto,
  ConvertToInvoiceDto,
} from '../dto/lead.dto';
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

@ApiTags('Leads')
@ApiBearerAuth('JWT-auth')
@Controller('leads')
@UseGuards(JwtAuthGuard)
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all leads' })
  @ApiResponse({ status: 200, description: 'Leads retrieved' })
  async findAll(@Auth() req: IAuthenticatedRequest) {
    return this.leadsService.findAllByUser(req.user.id);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get lead statistics' })
  @ApiResponse({ status: 200, description: 'Lead statistics retrieved' })
  async getStats(@Auth() req: IAuthenticatedRequest) {
    return this.leadsService.getStats(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get lead by ID' })
  @ApiResponse({ status: 200, description: 'Lead retrieved' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  async findOne(@Param('id') id: string, @Auth() req: IAuthenticatedRequest) {
    return this.leadsService.findById(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a lead' })
  @ApiResponse({ status: 200, description: 'Lead updated' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  @ApiBody({ type: UpdateLeadDto })
  async update(
    @Param('id') id: string,
    @Auth() req: IAuthenticatedRequest,
    @Body() updateLeadDto: UpdateLeadDto,
  ) {
    return this.leadsService.update(id, req.user.id, updateLeadDto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update lead status' })
  @ApiResponse({ status: 200, description: 'Lead status updated' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  @ApiBody({ type: UpdateLeadStatusDto })
  async updateStatus(
    @Param('id') id: string,
    @Auth() req: IAuthenticatedRequest,
    @Body() updateStatusDto: UpdateLeadStatusDto,
  ) {
    return this.leadsService.updateStatus(id, req.user.id, updateStatusDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a lead' })
  @ApiResponse({ status: 204, description: 'Lead deleted' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  async remove(@Param('id') id: string, @Auth() req: IAuthenticatedRequest) {
    await this.leadsService.delete(id, req.user.id);
  }

  @Post(':id/interaction')
  @ApiOperation({ summary: 'Create a lead interaction' })
  @ApiResponse({ status: 201, description: 'Interaction created' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  @ApiBody({ type: CreateInteractionDto })
  async createInteraction(
    @Param('id') id: string,
    @Auth() req: IAuthenticatedRequest,
    @Body() createInteractionDto: CreateInteractionDto,
  ) {
    return this.leadsService.createInteraction(
      req.user.id,
      createInteractionDto,
    );
  }

  @Post(':id/convert')
  @ApiOperation({ summary: 'Convert lead to invoice' })
  @ApiResponse({ status: 201, description: 'Invoice created from lead' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  @ApiParam({ name: 'id', description: 'Lead ID' })
  @ApiBody({ type: ConvertToInvoiceDto })
  async convertToInvoice(
    @Param('id') id: string,
    @Auth() req: IAuthenticatedRequest,
    @Body() convertDto: ConvertToInvoiceDto,
  ) {
    return this.leadsService.convertToInvoice(id, req.user.id, convertDto);
  }
}
