import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { Redis as RedisClient } from 'ioredis';
import redisConfig from 'src/config/redis.config';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClient;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const host = this.config.get<string>('REDIS_HOST', redisConfig().redis.host);
    const port = this.config.get<number>('REDIS_PORT', redisConfig().redis.port);

    this.client = new Redis({ host, port });

    this.client.on('connect', () => {
      console.log(`[Redis] Connected to redis://${host}:${port}`);
    });

    this.client.on('error', (err) => {
      console.error('[Redis] Error', err);
    });
  }

  onModuleDestroy() {
    return this.client.quit();
  }

  getClient(): RedisClient {
    return this.client;
  }

  // Convenience helpers
  async set(key: string, value: string, ttlSeconds?: number) {
    if (ttlSeconds) {
      await this.client.set(key, value, 'EX', ttlSeconds);
    } else {
      await this.client.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }
}
