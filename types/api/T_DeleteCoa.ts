import { Response } from "express";
import { ClassConstructor, Transform, Type, plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsObject, IsBoolean, IsOptional, IsISO8601, IsString, IsEnum, ValidateNested, IsArray, ValidationError, validateOrReject } from "class-validator";
import { Coa } from '../model/table/Coa'

export class T_DeleteCoa_headers {
  @IsNotEmpty({ message: 'authorization cannot be empty' })
  @IsString({ message: 'authorization must be a string' })
  authorization!: string
}
export class T_DeleteCoa_path {
  @IsNotEmpty({ message: 'id cannot be empty' })
  @Transform((param?: any): number | null => (param?.value === null || param?.value === undefined || param?.value === '') ? null : parseFloat(param.value))
  @IsNumber({}, { message: 'id must be a number (decimal)' })
  id!: number
}

export type T_DeleteCoa = (request: {
  headers: T_DeleteCoa_headers
  path: T_DeleteCoa_path
}, response: Response) => Promise<Coa>;

export const method = 'delete';
export const url_path = '/coa/:id';
export const alias = 'T_DeleteCoa';
export const is_streaming = false;
