import { Response } from "express";
import { ClassConstructor, Transform, Type, plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsObject, IsBoolean, IsOptional, IsISO8601, IsString, IsEnum, ValidateNested, IsArray, ValidationError, validateOrReject } from "class-validator";
import { JournalRes } from '../schema/JournalRes'

export class T_GetJournalsList_headers {
  @IsNotEmpty({ message: 'authorization cannot be empty' })
  @IsString({ message: 'authorization must be a string' })
  authorization!: string
}
export class T_GetJournalsList_query {
  @IsOptional()
  @Transform((param?: any): number | null => (param?.value === null || param?.value === undefined || param?.value === '') ? null : parseFloat(param.value))
  @IsNumber({}, { message: 'limit must be a number (decimal)' })
  limit?: number
  @IsOptional()
  @Transform((param?: any): number | null => (param?.value === null || param?.value === undefined || param?.value === '') ? null : parseFloat(param.value))
  @IsNumber({}, { message: 'offset must be a number (decimal)' })
  offset?: number
  @IsOptional()
  @IsString({ message: 'q must be a string' })
  q?: string
}

export type T_GetJournalsList = (request: {
  headers: T_GetJournalsList_headers
  query: T_GetJournalsList_query
}, response: Response) => Promise<JournalRes>;

export const method = 'get';
export const url_path = '/journals';
export const alias = 'T_GetJournalsList';
export const is_streaming = false;
