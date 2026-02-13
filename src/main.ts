// src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,

      // ✅✅✅ ต้องเพิ่ม 2 บรรทัดนี้ครับ ✅✅✅
      transform: true, // อนุญาตให้แปลง Type (เช่น String -> Number)
      transformOptions: {
        enableImplicitConversion: true, // ช่วยแปลงค่าพื้นฐานให้อัตโนมัติ
      },
    }),
  );

  await app.listen(8080);
  console.log('Backend is running on http://localhost:8080');
}
bootstrap();
