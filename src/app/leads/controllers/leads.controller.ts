import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Request,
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

@Controller('leads')
@UseGuards(JwtAuthGuard)
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  async findAll(@Request() req: any) {
    return this.leadsService.findAllByUser(req.user.id);
  }

  @Get('stats')
  async getStats(@Request() req: any) {
    return this.leadsService.getStats(req.user.id);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: any) {
    return this.leadsService.findById(id, req.user.id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Request() req: any,
    @Body() updateLeadDto: UpdateLeadDto,
  ) {
    return this.leadsService.update(id, req.user.id, updateLeadDto);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Request() req: any,
    @Body() updateStatusDto: UpdateLeadStatusDto,
  ) {
    return this.leadsService.updateStatus(id, req.user.id, updateStatusDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Request() req: any) {
    await this.leadsService.delete(id, req.user.id);
  }

  @Post(':id/interaction')
  async createInteraction(
    @Param('id') id: string,
    @Request() req: any,
    @Body() createInteractionDto: CreateInteractionDto,
  ) {
    return this.leadsService.createInteraction(
      req.user.id,
      createInteractionDto,
    );
  }

  @Post(':id/convert')
  async convertToInvoice(
    @Param('id') id: string,
    @Request() req: any,
    @Body() convertDto: ConvertToInvoiceDto,
  ) {
    return this.leadsService.convertToInvoice(id, req.user.id, convertDto);
  }
}
