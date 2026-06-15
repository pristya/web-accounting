import { Response } from "express";
import { ClassConstructor, Transform, Type, plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsObject, IsBoolean, IsOptional, IsISO8601, IsString, IsEnum, ValidateNested, IsArray, ValidationError, validateOrReject } from "class-validator";
import { JournalRes } from '../schema/JournalRes'

export class T_UpdateJournals_headers {
  @IsNotEmpty({ message: 'authorization cannot be empty' })
  @IsString({ message: 'authorization must be a string' })
  authorization!: string
}
export class T_UpdateJournals_path {
  @IsNotEmpty({ message: 'id cannot be empty' })
  @Transform((param?: any): number | null => (param?.value === null || param?.value === undefined || param?.value === '') ? null : parseFloat(param.value))
  @IsNumber({}, { message: 'id must be a number (decimal)' })
  id!: number
}
export class T_UpdateJournals_body {
  @IsNotEmpty({ message: 'nomor_bukti cannot be empty' })
  @IsString({ message: 'nomor_bukti must be a string' })
  nomor_bukti!: string
  @IsNotEmpty({ message: 'date cannot be empty' })
  @IsString({ message: 'date must be a string' })
  date!: string
  @IsNotEmpty({ message: 'description cannot be empty' })
  @IsString({ message: 'description must be a string' })
  description!: string
  @IsNotEmpty({ message: 'lampiran cannot be empty' })
  @IsString({ message: 'lampiran must be a string' })
  lampiran!: string
  @IsNotEmpty({ message: 'referensi cannot be empty' })
  @IsString({ message: 'referensi must be a string' })
  referensi!: string
  @IsNotEmpty({ message: 'entries cannot be empty' })
  @IsString({ message: 'entries must be a string' })
  entries!: string
}

export type T_UpdateJournals = (request: {
  headers: T_UpdateJournals_headers
  path: T_UpdateJournals_path
  body: T_UpdateJournals_body
}, response: Response) => Promise<JournalRes>;

export const method = 'put';
export const url_path = '/journals/:id';
export const alias = 'T_UpdateJournals';
export const is_streaming = false;
