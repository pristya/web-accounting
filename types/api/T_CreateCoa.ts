import { Response } from "express";
import { ClassConstructor, Transform, Type, plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsObject, IsBoolean, IsOptional, IsISO8601, IsString, IsEnum, ValidateNested, IsArray, ValidationError, validateOrReject } from "class-validator";
import { COAPayload } from '../schema/COAPayload'

export class T_CreateCoa_headers {
  @IsNotEmpty({ message: 'authorization cannot be empty' })
  @IsString({ message: 'authorization must be a string' })
  authorization!: string
}
export class T_CreateCoa_body {
  @IsNotEmpty({ message: 'code_account cannot be empty' })
  @IsString({ message: 'code_account must be a string' })
  code_account!: string
  @IsNotEmpty({ message: 'account cannot be empty' })
  @IsString({ message: 'account must be a string' })
  account!: string
  @IsNotEmpty({ message: 'jenis cannot be empty' })
  @IsString({ message: 'jenis must be a string' })
  jenis!: string
  @IsNotEmpty({ message: 'description cannot be empty' })
  @IsString({ message: 'description must be a string' })
  description!: string
  @IsNotEmpty({ message: 'normal_balance cannot be empty' })
  @IsString({ message: 'normal_balance must be a string' })
  normal_balance!: string
  @IsNotEmpty({ message: 'created_by cannot be empty' })
  @Transform((param?: any): number | null => (param?.value === null || param?.value === undefined || param?.value === '') ? null : parseFloat(param.value))
  @IsNumber({}, { message: 'created_by must be a number (decimal)' })
  created_by!: number
}

export type T_CreateCoa = (request: {
  headers: T_CreateCoa_headers
  body: T_CreateCoa_body
}, response: Response) => Promise<COAPayload>;

export const method = 'post';
export const url_path = '/coa';
export const alias = 'T_CreateCoa';
export const is_streaming = false;
