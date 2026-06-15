import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn, BaseEntity } from "typeorm";
import { User } from '../../model/table/User'

@Entity('Journals')
export class Journals extends BaseEntity {
  @Column({
    type: 'bigint',
    nullable: false,
  })
  @PrimaryGeneratedColumn('increment')
  id!: number;
  @ManyToOne(() => User, x => x.id, { nullable: false })
  @JoinColumn({ name: 'id_user' })
  otm_id_user?: User;
  @Column({
    name: 'id_user',
    type: 'bigint',
    nullable: false,
  })
  id_user!: number;
  @Column({
    type: 'timestamptz',
    nullable: false,
  })
  date!: Date;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  description!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  referensi!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  lampiran!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  nomor_bukti!: string;
}