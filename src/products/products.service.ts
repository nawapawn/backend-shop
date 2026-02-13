/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { Express } from 'express';

import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductDto } from './dto/search-product.dto';
import { safeUnlinkByRelativePath } from '../common/utils/file.utils';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<Product>,
  ) {}

  private toPublicImagePath(filePath: string): string {
    const normalizedPath = filePath.replace(/\\/g, '/');
    return normalizedPath.replace(/^(\.\/)?uploads\//, '');
  }

  // --- Create ---
  async create(
    dto: CreateProductDto,
    files: Array<Express.Multer.File> = [],
  ): Promise<Product> {
    const imagePaths = files.map((file) => this.toPublicImagePath(file.path));

    try {
      return await this.productModel.create({
        ...dto,
        images: imagePaths, // ✅ บันทึกเป็น Array
      });
    } catch {
      for (const file of files) {
        await safeUnlinkByRelativePath(file.path);
      }
      throw new InternalServerErrorException('Create product failed');
    }
  }

  // --- Find All ---
  async findAll(query: SearchProductDto): Promise<Product[]> {
    const { keyword, minPrice, maxPrice, sort, color } = query;

    // ✅ ใช้ any และปิด ESLint ด้านบนไฟล์ เพื่อแก้ปัญหา Type Mismatch และ Lint Error
    const filter: any = {};

    if (keyword) {
      filter.name = { $regex: keyword, $options: 'i' };
    }

    if (color) {
      filter.colors = { $regex: color, $options: 'i' };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    let queryBuilder = this.productModel.find(filter);

    if (sort === 'asc') {
      queryBuilder = queryBuilder.sort({ price: 1 });
    } else if (sort === 'desc') {
      queryBuilder = queryBuilder.sort({ price: -1 });
    } else {
      queryBuilder = queryBuilder.sort({ createdAt: -1 });
    }

    return queryBuilder.exec();
  }

  // --- Find One ---
  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  // --- Update ---
  async update(
    id: string,
    dto: UpdateProductDto,
    files: Array<Express.Multer.File> = [],
  ): Promise<Product> {
    // 1. แปลงรูปใหม่เป็น path
    const newImagePaths = files.map((file) =>
      this.toPublicImagePath(file.path),
    );

    // 2. รับรูปเก่า (ถ้ามี)
    let existingImages: string[] = [];
    if (dto.existingImages) {
      existingImages = Array.isArray(dto.existingImages)
        ? dto.existingImages
        : [dto.existingImages];
    }

    // 3. รวมรูป: เอา List รูปเก่าที่จัดเรียงแล้ว มาต่อด้วยรูปใหม่
    const finalImages = [...existingImages, ...newImagePaths];

    // 4. สร้าง object สำหรับ update
    const updatePayload = { ...dto, images: finalImages };
    delete updatePayload.existingImages;

    const updated = await this.productModel
      .findByIdAndUpdate(id, updatePayload, { new: true })
      .exec();

    if (!updated) {
      for (const file of files) await safeUnlinkByRelativePath(file.path);
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return updated;
  }

  // --- Remove ---
  async remove(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    await this.productModel.findByIdAndDelete(id).exec();

    // ลบไฟล์จริง (Optional)
    if (product.images && product.images.length > 0) {
      const uploadRoot = process.env.UPLOAD_DEST || './uploads';
      for (const img of product.images) {
        try {
          await safeUnlinkByRelativePath(`${uploadRoot}/${img}`);
        } catch {
          // ignore error if file not found
        }
      }
    }
    return product;
  }
}
