import 'reflect-metadata';
import { fileURLToPath } from 'node:url';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { BadRequestFilter } from './bad-request.filter.js';
import { ConversionsController } from './conversions.controller.js';
import { PrismaService } from './prisma.service.js';

@Module({ controllers: [ConversionsController], providers: [PrismaService] })
class AppModule {}

const app = await NestFactory.create<NestExpressApplication>(AppModule);
app.disable('x-powered-by');
app.useGlobalFilters(new BadRequestFilter());
app.useStaticAssets(fileURLToPath(new URL('../web', import.meta.url)));
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 3000);
