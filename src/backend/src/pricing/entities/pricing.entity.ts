import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum PricingType {
  ENERGY = 'energy',
  POWER = 'power',
  DISTRIBUTION = 'distribution',
  TRANSMISSION = 'transmission',
}

@Entity('pricing')
export class Pricing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: PricingType,
  })
  type: PricingType;

  @Column('decimal', { precision: 10, scale: 2 })
  value: number;

  @Column()
  unit: string;

  @Column()
  validFrom: Date;

  @Column({ nullable: true })
  validTo: Date;

  @Column({ nullable: true })
  zone: string;

  @Column({ nullable: true })
  distributionCompany: string;

  @Column({ default: true })
  isActive: boolean;

  @Column('text', { nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
