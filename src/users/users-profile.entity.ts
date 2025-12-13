import {
  Entity,
  Column,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { UsersAuth } from './users-auth.entity';

@Entity('users_profile')
export class UsersProfile {
  @PrimaryColumn('uuid', { name: 'user_id' })
  userId: string;

  @OneToOne(() => UsersAuth, auth => auth.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UsersAuth;

  @Column({ unique: true })
  username: string;

  @Column({ nullable: true, name: 'avatar_url' })
  avatarUrl: string;

  @Column({ nullable: true })
  bio: string;

  @Column({ nullable: true })
  country: string;

  @Column({ type: 'jsonb', default: {} })
  preferences: any;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}