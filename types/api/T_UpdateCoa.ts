import { Response } from "express";
import { ClassConstructor, Transform, Type, plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsObject, IsBoolean, IsOptional, IsISO8601, IsString, IsEnum, ValidateNested, IsArray, ValidationError, validateOrReject } from "class-validator";
import { COAPayload } from '../schema/COAPayload'
import { Coa } from '../model/table/Coa'

export class T_UpdateCoa_headers {
  @IsNotEmpty({ message: 'authorization cannot be empty' })
  @IsString({ message: 'authorization must be a string' })
  authorization!: string
}
export class T_UpdateCoa_path {
  @IsNotEmpty({ message: 'id cannot be empty' })
  @Transform((param?: any): number | null => (param?.value === null || param?.value === undefined || param?.value === '') ? null : parseFloat(param.value))
  @IsNumber({}, { message: 'id must be a number (decimal)' })
  id!: number
}
export class T_UpdateCoa_body {
  @IsNotEmpty({ message: 'data cannot be empty' })
  @IsObject()
  @ValidateNested()
  @Type(() => COAPayload)
  data!: COAPayload
}

export type T_UpdateCoa = (request: {
  headers: T_UpdateCoa_headers
  path: T_UpdateCoa_path
  body: T_UpdateCoa_body
}, response: Response) => Promise<Coa>;

export const method = 'put';
export const url_path = '/coa/:id';
export const alias = 'T_UpdateCoa';
export const is_streaming = false;
