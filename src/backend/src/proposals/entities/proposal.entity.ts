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
import { Client } from '../../clients/entities/client.entity';
import { Branch } from './branch.entity';

export enum ProposalStatus {
  LEAD = 'lead',
  QUALIFIED = 'qualified',
  PROPOSAL = 'proposal',
  NEGOTIATION = 'negotiation',
  AWARDED = 'awarded',
  LOST = 'lost',
}

@Entity('proposals')
export class Proposal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  clientName: string;

  @Column()
  rut: string;

  @Column()
  address: string;

  @Column()
  contactName: string;

  @Column()
  email: string;

  @Column()
  phone: string;

  @Column({
    type: 'enum',
    enum: ProposalStatus,
    default: ProposalStatus.LEAD,
  })
  status: ProposalStatus;

  @Column('decimal', { precision: 15, scale: 2 })
  totalAmount: number;

  @Column('int')
  contractYears: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  gwhOffered: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  gwhAwarded: number;

  @Column({ nullable: true })
  pdfUrl: string;

  @Column('jsonb', { nullable: true })
  extraServices: {
    id: string;
    name: string;
    description: string;
    selected: boolean;
    price?: number;
  }[];

  @Column('int', { default: 1 })
  version: number;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => User, (user) => user.proposals)
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column()
  createdById: string;

  @ManyToOne(() => Client, (client) => client.proposals, { nullable: true })
  @JoinColumn({ name: 'clientId' })
  client: Client;

  @Column({ nullable: true })
  clientId: string;

  @OneToMany(() => Branch, (branch) => branch.proposal, { cascade: true })
  branches: Branch[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
