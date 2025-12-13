// src/redis/redis.module.ts
import { Module, Global } from '@nestjs/common';
import { RedisService } from './redis.service';

@Global() // make it globally available (optional but convenient)
@Module({
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}
