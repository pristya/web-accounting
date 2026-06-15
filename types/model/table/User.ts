import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn, BaseEntity } from "typeorm";
import { UserType } from '../../model/enum/UserType'

@Entity('User')
export class User extends BaseEntity {
  @Column({
    type: 'bigint',
    nullable: false,
  })
  @PrimaryGeneratedColumn('increment')
  id!: number;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 50,
  })
  fullname!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 50,
  })
  username!: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 100,
  })
  password!: string;
  @Column({
    type: 'enum',
    enum: UserType,
    nullable: false,
    default: 'user',
  })
  role_id!: UserType;
  @Column({
    type: 'timestamptz',
    nullable: false,
  })
  created_at!: Date;
}