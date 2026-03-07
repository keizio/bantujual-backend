import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice, InvoiceItem } from '../entities/invoice.entity';
import { CreateInvoiceDto, UpdateInvoiceDto } from '../dto/invoice.dto';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private invoiceItemRepository: Repository<InvoiceItem>,
  ) {}

  async findAllByUser(userId: string): Promise<Invoice[]> {
    return this.invoiceRepository.find({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string, userId: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, userId },
      relations: ['items'],
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async create(
    userId: string,
    createInvoiceDto: CreateInvoiceDto,
  ): Promise<Invoice> {
    const {
      clientName,
      clientEmail,
      clientPhone,
      clientAddress,
      items,
      taxRate = 0,
      discountAmount = 0,
      dueDate,
      notes,
      leadId,
    } = createInvoiceDto;

    const subtotal = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    const taxAmount = subtotal * ((taxRate ?? 0) / 100);
    const total = subtotal + taxAmount - discountAmount;

    const invoiceNumber = await this.generateInvoiceNumber(userId);

    const invoice = this.invoiceRepository.create({
      invoiceNumber,
      userId,
      clientName,
      clientEmail,
      clientPhone: clientPhone ?? undefined,
      clientAddress: clientAddress ?? undefined,
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      total,
      status: 'draft',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      notes: notes ?? undefined,
      leadId: leadId ?? undefined,
      items: items.map((item) =>
        this.invoiceItemRepository.create({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.quantity * item.unitPrice,
        }),
      ),
    });

    return this.invoiceRepository.save(invoice);
  }

  async update(
    id: string,
    userId: string,
    updateInvoiceDto: UpdateInvoiceDto,
  ): Promise<Invoice> {
    const invoice = await this.findById(id, userId);

    const { taxRate, discountAmount } = updateInvoiceDto;

    if (taxRate !== undefined || discountAmount !== undefined) {
      const newTaxRate = taxRate ?? invoice.taxRate;
      const newDiscountAmount = discountAmount ?? invoice.discountAmount;

      invoice.taxRate = newTaxRate;
      invoice.taxAmount = invoice.subtotal * (newTaxRate / 100);
      invoice.discountAmount = newDiscountAmount;
      invoice.total = invoice.subtotal + invoice.taxAmount - newDiscountAmount;
    }

    Object.assign(invoice, updateInvoiceDto);
    return this.invoiceRepository.save(invoice);
  }

  async delete(id: string, userId: string): Promise<void> {
    const invoice = await this.findById(id, userId);
    await this.invoiceRepository.remove(invoice);
  }

  async markAsPaid(id: string, userId: string): Promise<Invoice> {
    const invoice = await this.findById(id, userId);
    invoice.status = 'paid';
    invoice.paidAt = new Date();
    return this.invoiceRepository.save(invoice);
  }

  async send(id: string, userId: string): Promise<Invoice> {
    const invoice = await this.findById(id, userId);
    invoice.status = 'pending';
    return this.invoiceRepository.save(invoice);
  }

  async generatePdf(id: string, userId: string): Promise<Buffer> {
    const invoice = await this.findById(id, userId);

    const pdfContent = `
      INVOICE
      =======
      Invoice Number: ${invoice.invoiceNumber}
      Date: ${invoice.createdAt.toISOString()}
      Due Date: ${invoice.dueDate?.toISOString() || 'N/A'}

      Bill To:
      ${invoice.clientName}
      ${invoice.clientEmail}
      ${invoice.clientPhone || ''}
      ${invoice.clientAddress || ''}

      Items:
      ${invoice.items
        .map(
          (item) =>
            `${item.description} x${item.quantity} @ $${item.unitPrice} = $${item.amount}`,
        )
        .join('\n')}

      Subtotal: $${invoice.subtotal}
      Tax (${invoice.taxRate}%): $${invoice.taxAmount}
      Discount: $${invoice.discountAmount}
      Total: $${invoice.total}

      Status: ${invoice.status}
      ${invoice.notes ? `Notes: ${invoice.notes}` : ''}
    `;

    return Buffer.from(pdfContent);
  }

  private async generateInvoiceNumber(userId: string): Promise<string> {
    const count = await this.invoiceRepository.count({ where: { userId } });
    const prefix = 'INV';
    const year = new Date().getFullYear();
    const number = (count + 1).toString().padStart(4, '0');
    return `${prefix}-${year}-${number}`;
  }

  async findByExternalId(
    externalId: string,
    provider: string,
  ): Promise<Invoice | null> {
    const invoices = await this.invoiceRepository.find();
    return (
      invoices.find(
        (inv) => inv.metadata?.[`${provider}ExternalId`] === externalId,
      ) || null
    );
  }

  async findByStripeInvoiceId(
    stripeInvoiceId: string,
  ): Promise<Invoice | null> {
    const invoices = await this.invoiceRepository.find();
    return (
      invoices.find(
        (inv) => inv.metadata?.stripeInvoiceId === stripeInvoiceId,
      ) || null
    );
  }

  async findByXenditExternalId(
    xenditExternalId: string,
  ): Promise<Invoice | null> {
    const invoices = await this.invoiceRepository.find();
    return (
      invoices.find(
        (inv) => inv.metadata?.xenditExternalId === xenditExternalId,
      ) || null
    );
  }

  async findByMidtransOrderId(
    midtransOrderId: string,
  ): Promise<Invoice | null> {
    const invoices = await this.invoiceRepository.find();
    return (
      invoices.find(
        (inv) => inv.metadata?.midtransOrderId === midtransOrderId,
      ) || null
    );
  }

  async updateMetadata(id: string, key: string, value: any): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({ where: { id } });
    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }
    invoice.metadata = { ...invoice.metadata, [key]: value };
    return this.invoiceRepository.save(invoice);
  }
}
