import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('subscription_history')
export class SubscriptionHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  plan: string;

  @Column({ default: 'active' })
  status:
    | 'active'
    | 'cancelled'
    | 'expired'
    | 'paused'
    | 'failed'
    | 'pending'
    | 'trialing'
    | 'past_due';

  @Column()
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;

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

  @Column({ nullable: true, enum: ['XENDIT', 'MIDTRANS'] })
  provider: 'XENDIT' | 'MIDTRANS';

  @Column({ nullable: true })
  paymentMethod: string;

  @Column({ nullable: true })
  eventType: string;

  @CreateDateColumn()
  createdAt: Date;
}
