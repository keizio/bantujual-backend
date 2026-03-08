import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Subscription } from './subscription.entity';

@Entity('subscription_plans')
export class SubscriptionPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column()
  priceDisplay: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'jsonb' })
  features: string[];

  @Column()
  cta: string;

  @Column({ default: false })
  popular: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 'monthly' })
  billingPeriod: 'monthly' | 'yearly';

  @Column({ default: 1 })
  billingInterval: number;

  @OneToMany(() => Subscription, (subscription) => subscription.plan)
  subscriptions: Subscription[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
