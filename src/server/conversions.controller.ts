import { BadRequestException, Body, Controller, Get, Post } from '@nestjs/common';
import { isValidKm, kmToMiles } from './convert.js';
import type { Conversion } from './generated/client.js';
import { PrismaService } from './prisma.service.js';

const HISTORY_SIZE = 10;

function toResponse({ id, km, miles, createdAt }: Conversion) {
  return { id, km, miles: miles.toFixed(2), createdAt: createdAt.toISOString() };
}

@Controller('api/conversions')
export class ConversionsController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  async create(@Body() body: { km?: unknown } | null | undefined) {
    const km = body?.km;
    if (!isValidKm(km)) {
      throw new BadRequestException(
        'Enter kilometres as a number with up to 6 digits and up to 2 decimals, for example 12.5.',
      );
    }
    return toResponse(await this.prisma.conversion.create({ data: { km, miles: kmToMiles(km) } }));
  }

  @Get()
  async list() {
    // Ids only ever increase, so unlike createdAt they cannot tie.
    const rows = await this.prisma.conversion.findMany({ orderBy: { id: 'desc' }, take: HISTORY_SIZE });
    return rows.map(toResponse);
  }
}
