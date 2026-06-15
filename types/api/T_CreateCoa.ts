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
  @IsNotEmpty({ message: 'data cannot be empty' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => COAPayload)
  data!: COAPayload[]
}

export type T_CreateCoa = (request: {
  headers: T_CreateCoa_headers
  body: T_CreateCoa_body
}, response: Response) => Promise<COAPayload>;

export const method = 'post';
export const url_path = '/coa';
export const alias = 'T_CreateCoa';
export const is_streaming = false;
