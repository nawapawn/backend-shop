// src/products/products.module.ts
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { MongooseModule } from '@nestjs/mongoose';

import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

import { Product, ProductSchema } from './entities/product.entity';
import { PRODUCT_IMAGE, PRODUCT_STORAGE_FOLDER } from './products.constants';

import { multerConfigFactory } from '../common/utils/multer.config';

import { AuthModule } from 'src/auth/auth.module';
@Module({
  imports: [

    AuthModule,
    // MongoDB schema
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),

    // File upload (Multer)
    MulterModule.registerAsync(
      multerConfigFactory(PRODUCT_STORAGE_FOLDER, {
        maxSize: PRODUCT_IMAGE.MAX_SIZE,
        allowedMimeTypes: PRODUCT_IMAGE.ALLOWED_MIME_TYPES,
      }),
    ),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
