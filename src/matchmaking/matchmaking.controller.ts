// src/matchmaking/matchmaking.controller.ts
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { MatchmakingService } from './matchmaking.service';
import { CancelQueueDto, JoinQueueDto } from './matchmaking.dto';

@Controller('matchmaking')
export class MatchmakingController {
  constructor(private readonly mmService: MatchmakingService) {}

  @Post('join')
  async join(@Body() body: JoinQueueDto) {
    const { userId, rating } = body;
    return this.mmService.joinQueue(userId, rating);
  }

  @Get('status/:userId')
  async status(@Param('userId') userId: string) {
    return this.mmService.getStatus(userId);
  }

  @Post('cancel')
  async cancel(@Body() body: CancelQueueDto) {
    return this.mmService.cancel(body.userId);
  }

  @Get('game/:gameId')
  async game(@Param('gameId') gameId: string) {
    return this.mmService.getGame(gameId);
  }
}
