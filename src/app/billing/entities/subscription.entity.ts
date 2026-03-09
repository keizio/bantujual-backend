import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SubscriptionPlan } from './subscription-plan.entity';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  planId: string;

  @ManyToOne(() => SubscriptionPlan, (plan) => plan.subscriptions, {
    nullable: true,
  })
  @JoinColumn({ name: 'planId' })
  plan: SubscriptionPlan;

  @Column({ default: 'pending' })
  status:
    | 'active'
    | 'cancelled'
    | 'expired'
    | 'trialing'
    | 'past_due'
    | 'paused'
    | 'failed'
    | 'pending';

  @Column()
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;

  @Column({ nullable: true })
  nextBillingDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ nullable: true })
  stripeSubscriptionId: string;

  @Column({ nullable: true })
  xenditSubscriptionId: string;

  @Column({ nullable: true })
  midtransSubscriptionId: string;

  @Column({ nullable: true })
  externalSubscriptionId: string;

  @Column({ nullable: true })
  stripeCustomerId: string;

  @Column({ nullable: true, enum: ['XENDIT', 'MIDTRANS'] })
  provider: 'XENDIT' | 'MIDTRANS';

  @Column({ nullable: true })
  paymentMethod: string;

  @Column({ nullable: true, enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'] })
  billingCycle: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

  @Column({ type: 'int', default: 1 })
  intervalCount: number;

  @Column({ nullable: true })
  stripePriceId: string;

  @Column({ nullable: true })
  canceledAt: Date;

  @Column({ default: false })
  cancelAtPeriodEnd: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
