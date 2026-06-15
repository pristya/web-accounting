import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn, BaseEntity } from "typeorm";
import { normal_balance } from '../../model/enum/normal_balance'
import { User } from '../../model/table/User'

@Entity('Coa')
export class Coa extends BaseEntity {
  @Column({
    type: 'bigint',
    nullable: false,
  })
  @PrimaryGeneratedColumn('increment')
  id!: number;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  code_account!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  account!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  jenis!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  description!: string;
  @Column({
    type: 'enum',
    enum: normal_balance,
    nullable: false,
  })
  normal_balance!: normal_balance;
  @ManyToOne(() => User, x => x.id, { nullable: false })
  @JoinColumn({ name: 'created_by' })
  otm_created_by?: User;
  @Column({
    name: 'created_by',
    type: 'bigint',
    nullable: false,
  })
  created_by!: number;
}