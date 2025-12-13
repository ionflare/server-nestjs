import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
//import { UsersModule } from '../users/users.module';
import { UsersModule } from 'src/users/users.module';
import { RedisModule } from 'src/redis/redis.module';
import { JwtGuard } from './jwt-auth.guard';
import authConfig from 'src/config/auth.config';

@Module({
  imports: [
    UsersModule,
    RedisModule,
    JwtModule.register({
      secret: authConfig().jwt.secret,
      signOptions: { expiresIn: authConfig().jwt.expiresIn },  // access token
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtGuard],
})
export class AuthModule {}
