import { Transform } from 'class-transformer';
import { IsByteLength, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { LoginDto } from './login.dto.js';

export class RegisterDto extends LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsByteLength(8, 72, { message: 'Password harus berukuran 8–72 byte.' })
  @MinLength(8)
  declare password: string;
}
