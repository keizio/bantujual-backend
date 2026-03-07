import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../../invoices/entities/invoice.entity';
import { Lead } from '../../leads/entities/lead.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(Lead)
    private leadRepository: Repository<Lead>,
  ) {}

  async getDashboard(userId: string) {
    const [
      totalInvoices,
      paidInvoices,
      pendingInvoices,
      overdueInvoices,
      totalLeads,
      newLeads,
      convertedLeads,
    ] = await Promise.all([
      this.invoiceRepository.count({ where: { userId } }),
      this.invoiceRepository.count({ where: { userId, status: 'paid' } }),
      this.invoiceRepository.count({ where: { userId, status: 'pending' } }),
      this.invoiceRepository.count({ where: { userId, status: 'overdue' } }),
      this.leadRepository.count({ where: { userId } }),
      this.leadRepository.count({ where: { userId, status: 'new' } }),
      this.leadRepository.count({ where: { userId, status: 'converted' } }),
    ]);

    const revenue = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .where('invoice.userId = :userId', { userId })
      .andWhere('invoice.status = :status', { status: 'paid' })
      .select('SUM(invoice.total)', 'total')
      .getRawOne();

    const pendingRevenue = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .where('invoice.userId = :userId', { userId })
      .andWhere('invoice.status IN (:...statuses)', {
        statuses: ['pending', 'overdue'],
      })
      .select('SUM(invoice.total)', 'total')
      .getRawOne();

    return {
      invoices: {
        total: totalInvoices,
        paid: paidInvoices,
        pending: pendingInvoices,
        overdue: overdueInvoices,
      },
      revenue: {
        total: parseFloat(revenue?.total || '0'),
        pending: parseFloat(pendingRevenue?.total || '0'),
      },
      leads: {
        total: totalLeads,
        new: newLeads,
        converted: convertedLeads,
        rate: totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0,
        conversionRate:
          totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0,
      },
    };
  }

  async getRevenue(userId: string, period: string = 'month') {
    const invoices = await this.invoiceRepository.find({
      where: { userId, status: 'paid' },
      order: { paidAt: 'ASC' },
    });

    return {
      total: invoices.reduce((sum, inv) => sum + Number(inv.total), 0),
      byMonth: invoices.reduce(
        (acc, inv) => {
          if (inv.paidAt) {
            const month = inv.paidAt.toISOString().slice(0, 7);
            acc[month] = (acc[month] || 0) + Number(inv.total);
          }
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }

  async getLeadAnalytics(userId: string) {
    const leads = await this.leadRepository.find({ where: { userId } });

    return {
      total: leads.length,
      byStatus: {
        new: leads.filter((l) => l.status === 'new').length,
        contacted: leads.filter((l) => l.status === 'contacted').length,
        qualified: leads.filter((l) => l.status === 'qualified').length,
        converted: leads.filter((l) => l.status === 'converted').length,
        lost: leads.filter((l) => l.status === 'lost').length,
        spam: leads.filter((l) => l.status === 'spam').length,
      },
      byPlatform: {
        instagram: leads.filter((l) => l.platform === 'instagram').length,
        whatsapp: leads.filter((l) => l.platform === 'whatsapp').length,
        twitter: leads.filter((l) => l.platform === 'twitter').length,
        tiktok: leads.filter((l) => l.platform === 'tiktok').length,
        facebook: leads.filter((l) => l.platform === 'facebook').length,
      },
      averageConfidence:
        leads.length > 0
          ? leads.reduce((sum, l) => sum + Number(l.confidenceScore), 0) /
            leads.length
          : 0,
    };
  }

  async getInvoiceAnalytics(userId: string) {
    const invoices = await this.invoiceRepository.find({ where: { userId } });

    return {
      total: invoices.length,
      byStatus: {
        draft: invoices.filter((i) => i.status === 'draft').length,
        pending: invoices.filter((i) => i.status === 'pending').length,
        paid: invoices.filter((i) => i.status === 'paid').length,
        overdue: invoices.filter((i) => i.status === 'overdue').length,
        cancelled: invoices.filter((i) => i.status === 'cancelled').length,
      },
      totalRevenue: invoices
        .filter((i) => i.status === 'paid')
        .reduce((sum, i) => sum + Number(i.total), 0),
      averageInvoiceValue:
        invoices.length > 0
          ? invoices.reduce((sum, i) => sum + Number(i.total), 0) /
            invoices.length
          : 0,
    };
  }

  async getAiInsights(userId: string) {
    const leads = await this.leadRepository.find({ where: { userId } });
    const invoices = await this.invoiceRepository.find({ where: { userId } });

    const convertedLeads = leads.filter((l) => l.status === 'converted');
    const conversionRate =
      leads.length > 0 ? (convertedLeads.length / leads.length) * 100 : 0;

    const insights = {
      trends: [
        {
          type: 'conversion_rate',
          value: conversionRate,
          message:
            conversionRate > 20
              ? 'Your conversion rate is excellent!'
              : 'Room for improvement in conversion rate',
        },
      ],
      recommendations: [] as string[],
      predictions: {
        expectedRevenue: invoices
          .filter((i) => i.status === 'pending')
          .reduce((sum, i) => sum + Number(i.total), 0),
        conversionRate: conversionRate,
      },
    };

    if (conversionRate < 10) {
      insights.recommendations.push(
        'Consider following up with leads more quickly',
      );
    }

    const highIntentLeads = leads.filter(
      (l) => l.intent === 'high_interest' && l.status === 'new',
    );
    if (highIntentLeads.length > 0) {
      insights.recommendations.push(
        `You have ${highIntentLeads.length} high-intent leads waiting for follow-up`,
      );
    }

    return insights;
  }
}
