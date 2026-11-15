
import {
    IsNotEmpty,
    IsNumber,
    IsString,
    Min,
  } from 'class-validator';
  
  export class CreateMountainDto {
    @IsString()
    @IsNotEmpty()
    name: string;
  
    @IsString()
    @IsNotEmpty()
    location: string;
  
    @IsNumber()
    @Min(1)
    elevation: number;
  
    @IsString()
    @IsNotEmpty()
    difficulty: string;
  
    @IsString()
    @IsNotEmpty()
    description: string;
  }
  