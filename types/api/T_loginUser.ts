import { Response } from "express";
import { ClassConstructor, Transform, Type, plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsObject, IsBoolean, IsOptional, IsISO8601, IsString, IsEnum, ValidateNested, IsArray, ValidationError, validateOrReject } from "class-validator";
import { AuthResponse } from '../schema/AuthResponse'

export class T_loginUser_body {
  @IsNotEmpty({ message: 'username cannot be empty' })
  @IsString({ message: 'username must be a string' })
  username!: string
  @IsNotEmpty({ message: 'password cannot be empty' })
  @IsString({ message: 'password must be a string' })
  password!: string
}

export type T_loginUser = (request: {
  body: T_loginUser_body
}, response: Response) => Promise<AuthResponse>;

export const method = 'post';
export const url_path = '/login';
export const alias = 'T_loginUser';
export const is_streaming = false;
