// src/products/dto/search-product.dto.ts
import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchProductDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @Type(() => Number) // แปลงค่าจาก URL เป็นตัวเลข
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsString()
  sort?: string; // รับค่า 'asc' หรือ 'desc'

  // ✅✅✅ ต้องเพิ่มบรรทัดนี้ครับ ไม่งั้นเจอ Error 400 แน่นอน
  @IsOptional()
  @IsString()
  color?: string;
}
