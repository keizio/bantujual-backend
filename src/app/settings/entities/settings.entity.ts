import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('settings')
export class Settings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false })
  userId: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'jsonb' })
  business: {
    name: string;
    logo: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    taxId: string;
  };

  @Column({ type: 'jsonb' })
  invoice: {
    prefix: string;
    nextNumber: number;
    defaultDueDays: number;
    defaultTaxRate: number;
    defaultPaymentTerms: string;
    notes: string;
    footerText: string;
  };

  @Column({ type: 'jsonb' })
  ai: {
    confidenceThreshold: number;
    autoReply: boolean;
    autoCreateLead: boolean;
    sentimentAnalysis: boolean;
    activeProvider: string;
    fallbackProviders: string[];
  };

  @Column({ type: 'jsonb' })
  notifications: {
    newLead: boolean;
    invoicePaid: boolean;
    invoiceOverdue: boolean;
    weeklyReport: boolean;
  };

  @Column({ type: 'jsonb' })
  banking: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    swiftCode: string;
  };

  @Column({ type: 'jsonb', nullable: true })
  taxProvider: {
    provider: 'stripe' | 'taxjar' | 'avalara' | 'manual';
    apiKey?: string;
    enabled: boolean;
  } | null;

  @Column({ type: 'jsonb', nullable: true })
  taxZones: {
    id: string;
    name: string;
    country: string;
    state?: string;
    postalCode?: string;
    rate: number;
    isActive: boolean;
  }[];

  @Column({ type: 'jsonb', nullable: true })
  shippingRules: {
    id: string;
    name: string;
    country: string;
    state?: string;
    postalCode?: string;
    method: string;
    rate: number;
    freeShippingThreshold?: number;
    estimatedDays: string;
    isActive: boolean;
  }[];

  @UpdateDateColumn()
  updatedAt: Date;
}
