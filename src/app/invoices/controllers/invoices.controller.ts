import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { InvoicesService } from '../services/invoices.service';
import { CreateInvoiceDto, UpdateInvoiceDto } from '../dto/invoice.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('invoices')
@UseGuards(JwtAuthGuard)
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  async findAll(@Request() req: any) {
    return this.invoicesService.findAllByUser(req.user.id);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: any) {
    return this.invoicesService.findById(id, req.user.id);
  }

  @Post()
  async create(
    @Request() req: any,
    @Body() createInvoiceDto: CreateInvoiceDto,
  ) {
    return this.invoicesService.create(req.user.id, createInvoiceDto);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Request() req: any,
    @Body() updateInvoiceDto: UpdateInvoiceDto,
  ) {
    return this.invoicesService.update(id, req.user.id, updateInvoiceDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Request() req: any) {
    await this.invoicesService.delete(id, req.user.id);
  }

  @Post(':id/send')
  @HttpCode(HttpStatus.OK)
  async send(@Param('id') id: string, @Request() req: any) {
    return this.invoicesService.send(id, req.user.id);
  }

  @Post(':id/mark-paid')
  @HttpCode(HttpStatus.OK)
  async markPaid(@Param('id') id: string, @Request() req: any) {
    return this.invoicesService.markAsPaid(id, req.user.id);
  }

  @Get(':id/pdf')
  async getPdf(@Param('id') id: string, @Request() req: any) {
    const pdf = await this.invoicesService.generatePdf(id, req.user.id);
    return {
      buffer: pdf.toString('base64'),
      filename: `invoice-${id}.txt`,
    };
  }
}
