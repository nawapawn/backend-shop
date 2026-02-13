//  src/products/entities/product.entity.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, min: 0, type: Number, default: 0 })
  price: number;

  // ✅ ราคาโปรโมชั่น (Optional)
  @Prop({ type: Number })
  promotionPrice?: number;

  // ✅ เพิ่ม: จำนวนสินค้าในสต็อก
  @Prop({ required: true, min: 0, type: Number, default: 0 })
  stock: number;

  @Prop()
  description: string;

  @Prop([String])
  colors: string[];

  // ✅ เก็บหลายรูป (Array)
  @Prop([String])
  images: string[];

  // เก็บเผื่อไว้สำหรับข้อมูลเก่า (ถ้ามี)
  @Prop()
  imageUrl?: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// ✅ Virtual Field: สร้าง URL เต็มสำหรับทุกรูป
ProductSchema.virtual('fullImagePaths').get(function (this: Product) {
  if (!this.images || this.images.length === 0) return [];
  const serverPath = process.env.SERVER_PATH || 'http://localhost:8080/uploads';
  return this.images.map((image) => `${serverPath}/${image}`);
});
