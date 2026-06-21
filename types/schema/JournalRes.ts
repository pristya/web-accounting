import { ClassConstructor, Transform, Type, plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsObject, IsBoolean, IsOptional, IsISO8601, IsString, IsEnum, ValidateNested, IsArray, ValidationError, validateOrReject } from "class-validator";
import { Entry } from '../schema/Entry'

export class JournalRes {
  @IsNotEmpty({ message: 'id cannot be empty' })
  @Transform((param?: any): number | null => (param?.value === null || param?.value === undefined || param?.value === '') ? null : parseFloat(param.value))
  @IsNumber({}, { message: 'id must be a number (decimal)' })
  id!: number
  @IsNotEmpty({ message: 'id_user cannot be empty' })
  @IsString({ message: 'id_user must be a string' })
  id_user!: string
  @IsNotEmpty({ message: 'date cannot be empty' })
  @IsString({ message: 'date must be a string' })
  date!: string
  @IsNotEmpty({ message: 'description cannot be empty' })
  @IsString({ message: 'description must be a string' })
  description!: string
  @IsNotEmpty({ message: 'nomor_bukti cannot be empty' })
  @IsString({ message: 'nomor_bukti must be a string' })
  nomor_bukti!: string
  @IsNotEmpty({ message: 'lampiran cannot be empty' })
  @IsString({ message: 'lampiran must be a string' })
  lampiran!: string
  @IsNotEmpty({ message: 'referensi cannot be empty' })
  @IsString({ message: 'referensi must be a string' })
  referensi!: string
  @IsNotEmpty({ message: 'entries cannot be empty' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Entry)
  entries!: Entry[]
}