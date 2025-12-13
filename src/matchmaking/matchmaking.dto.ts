// src/matchmaking/matchmaking.dto.ts
import { IsNumber, IsString } from 'class-validator';

export class JoinQueueDto {
  //@IsString()
  userId: string;

  @IsNumber()
  rating: number;
}

export class CancelQueueDto {
  @IsString()
  userId: string;
}