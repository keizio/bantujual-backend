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

  @Column()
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

  @UpdateDateColumn()
  updatedAt: Date;
}
