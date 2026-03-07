import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  platform: 'instagram' | 'whatsapp' | 'twitter' | 'tiktok' | 'facebook';

  @Column()
  platformMessageId: string;

  @Column()
  authorName: string;

  @Column({ nullable: true })
  authorUsername: string;

  @Column({ nullable: true })
  authorAvatar: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'text', nullable: true })
  originalMessage: string;

  @Column({ nullable: true })
  messageTranslated: string;

  @Column()
  intent:
    | 'high_interest'
    | 'price_request'
    | 'problem_match'
    | 'enterprise_request'
    | 'support'
    | 'general';

  @Column({ type: 'decimal', precision: 3, scale: 2 })
  confidenceScore: number;

  @Column({ default: 'new' })
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost' | 'spam';

  @Column({ nullable: true })
  convertedToInvoiceId: string;

  @OneToMany(() => LeadInteraction, (interaction) => interaction.lead)
  interactions: LeadInteraction[];

  @Column({ type: 'jsonb', nullable: true })
  extractedData: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    budget?: string;
    timeline?: string;
  };

  @Column({ nullable: true })
  processedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('lead_interactions')
export class LeadInteraction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  leadId: string;

  @ManyToOne(() => Lead, (lead) => lead.interactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @Column()
  type: 'reply' | 'create_invoice' | 'add_note' | 'status_change';

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
