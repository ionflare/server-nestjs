// src/matchmaking/matchmaking.service.ts
import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

const QUEUE_KEY = 'mm:queue';

@Injectable()
export class MatchmakingService {
  constructor(private readonly redis: RedisService) {}

  private get client() {
    return this.redis.getClient();
  }

  async joinQueue(userId: string, rating: number) {
    // If user already has a match, return it
    const existingMatch = await this.client.hgetall(`mm:match:${userId}`);
    if (existingMatch && existingMatch.opponentId) {
      return {
        status: 'matched',
        opponentId: existingMatch.opponentId,
        gameId: existingMatch.gameId,
      };
    }

    const now = Date.now();

    // Store user info
    await this.client.hset(`mm:user:${userId}`, {
      rating: rating.toString(),
      joinedAt: now.toString(),
    });

    // Add to queue (score = rating)
    await this.client.zadd(QUEUE_KEY, rating, userId);

    // Try to find a match immediately
    const match = await this.tryMatch(userId, rating);
    if (match) {
      return {
        status: 'matched',
        opponentId: match.opponentId,
        gameId: match.gameId,
      };
    }

    return { status: 'searching' };
  }

  private async tryMatch(userId: string, rating: number) {
    const minRating = rating - 300;
    const maxRating = rating + 300;

    // Find up to 10 candidates within rating window
    const candidates = await this.client.zrangebyscore(
      QUEUE_KEY,
      minRating,
      maxRating,
      'LIMIT',
      0,
      10,
    );

    // Pick first that isn't self
    const opponentId = candidates.find((id) => id !== userId);
    if (!opponentId) {
      return null;
    }

    // Remove both from queue
    await this.client.zrem(QUEUE_KEY, userId);
    await this.client.zrem(QUEUE_KEY, opponentId);

    // Create game session
    const gameId = await this.createGame(userId, opponentId);

    const now = Date.now().toString();

    // Save match info for both users
    await this.client.hset(`mm:match:${userId}`, {
      opponentId,
      matchedAt: now,
      gameId: gameId.toString(),
    });

    await this.client.hset(`mm:match:${opponentId}`, {
      opponentId: userId,
      matchedAt: now,
      gameId: gameId.toString(),
    });

    return { opponentId, gameId };
  }

  /**
   * Create a new game in Redis and return its gameId.
   */
  private async createGame(player1Id: string, player2Id: string): Promise<number> {
    // Increment global game counter
    const gameId = await this.client.incr('game:nextId');
    const now = Date.now().toString();

    await this.client.hset(`game:${gameId}`, {
      player1Id,
      player2Id,
      createdAt: now,
      status: 'waiting', // or 'ongoing'
    });

    // Optionally: add reverse index so we can find current game by user quickly
    await this.client.set(`user:${player1Id}:currentGame`, gameId.toString(), 'EX', 3600);
    await this.client.set(`user:${player2Id}:currentGame`, gameId.toString(), 'EX', 3600);

    return gameId;
  }

  async getStatus(userId: string) {
    const match = await this.client.hgetall(`mm:match:${userId}`);
    if (match && match.opponentId) {
      return {
        status: 'matched',
        opponentId: match.opponentId,
        matchedAt: match.matchedAt,
        gameId: match.gameId,
      };
    }

    const score = await this.client.zscore(QUEUE_KEY, userId);
    if (score !== null) {
      return { status: 'searching' };
    }

    return { status: 'idle' };
  }

  async cancel(userId: string) {
    await this.client.zrem(QUEUE_KEY, userId);
    await this.client.del(`mm:user:${userId}`);
    // You might want to clear currentGame in a real app, but we skip here
    return { cancelled: true };
  }

  async getGame(gameId: string) {
    const game = await this.client.hgetall(`game:${gameId}`);
    if (!game || !game.player1Id) {
      return { exists: false };
    }
    return {
      exists: true,
      gameId,
      player1Id: game.player1Id,
      player2Id: game.player2Id,
      status: game.status,
      createdAt: game.createdAt,
    };
  }
}
