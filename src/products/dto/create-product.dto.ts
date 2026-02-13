import {
  IsString,
  IsNumber,
  Min,
  Max,
  IsNotEmpty,
  IsOptional,
  IsArray,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(0)
  @Max(10000000)
  @Type(() => Number)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  promotionPrice?: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stock: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  // ✅ แก้ไขตรงนี้: Cast ค่า value ให้เป็น string[] ก่อน return
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    // ถ้าไม่ใช่ string (น่าจะเป็น Array อยู่แล้ว หรือ undefined)
    // ให้บอก TypeScript ว่านี่คือ string[] นะ
    return value as string[];
  })
  colors?: string[];

  @IsOptional()
  existingImages?: string | string[];
}
