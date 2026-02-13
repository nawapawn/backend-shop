// src/users/users.module.ts
// Module ผูกให้บริการ UsersService ทำงานเชื่อมต่อกับฐานข้อมูล MongoDB ผ่าน Mongoose

import { Module } from '@nestjs/common';

import { MongooseModule } from '@nestjs/mongoose';

import { UsersService } from './users.service';

import { User, UserSchema } from './schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],

  providers: [UsersService],

  exports: [UsersService],
})
export class UsersModule {}
