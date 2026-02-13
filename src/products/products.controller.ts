import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles, // ✅ ใช้ UploadedFiles (มี s)
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  UseGuards
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express'; // ✅ ใช้ FilesInterceptor (มี s)
import type { Express } from 'express';

import { ProductsService } from './products.service';
import { PRODUCT_IMAGE } from './products.constants';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductDto } from './dto/search-product.dto';

import { AccessTokenGuard } from 'src/auth/guards/access-token.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseInterceptors(FilesInterceptor('images', 10)) // ✅ รับสูงสุด 10 รูป
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles('admin')
  create(
    @Body() dto: CreateProductDto,
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: PRODUCT_IMAGE.MAX_SIZE }),
        ],
      }),
    )
    files: Array<Express.Multer.File>, // ✅ รับเป็น Array
  ) {
    return this.productsService.create(dto, files);
  }

  @Get()
  findAll(@Query() query: SearchProductDto) {
    return this.productsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @UseInterceptors(FilesInterceptor('images', 10)) // ✅ รับสูงสุด 10 รูป
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: PRODUCT_IMAGE.MAX_SIZE }),
        ],
      }),
    )
    files: Array<Express.Multer.File>, // ✅ รับเป็น Array
  ) {
    return this.productsService.update(id, dto, files);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
