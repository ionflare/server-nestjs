import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersSeed } from './users.seed';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersAuth } from './users-auth.entity';
import { UsersProfile } from './users-profile.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UsersAuth, UsersProfile])],
  providers: [UsersSeed, UsersService],
  exports: [UsersSeed, UsersService],
})
export class UsersModule {}