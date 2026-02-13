// src/auth/dto/auth.dto.ts
// DTO สำหรับการรับข้อมูลการเข้าสู่ระบบ (Login) Dto คือโครงสร้างของข้อมูล ระหว่าง client และ scemas ในฐานข้อมูล

import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class AuthDto {
  // ตรวจสอบว่าเป็นอีเมลที่ถูกต้อง
  @IsEmail({}, { message: 'รูปแบบอีเมลไม่ถูกต้อง' })
  email: string;

  // รหัสผ่านต้องไม่ว่างเปล่า และมีความยาวอย่างน้อย 8 ตัวอักษร
  @IsNotEmpty()
  @MinLength(8, { message: 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร' })
  password: string;
}
