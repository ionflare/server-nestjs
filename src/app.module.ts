import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersAuth } from './users/users-auth.entity';
import { UsersProfile } from './users/users-profile.entity';
import { RedisModule } from './redis/redis.module';
import { MatchmakingModule } from './matchmaking/matchmaking.module';
import appConfig from './config/app.config';
import dbConfig from './config/db.config';
import redisConfig from './config/redis.config';
import authConfig from './config/auth.config';

@Module({

  imports: [ConfigModule.forRoot({
    isGlobal: true, envFilePath: [
      `env/.env.${process.env.NODE_ENV}`,
      'env/.env.local',
    ],
    load: [appConfig, dbConfig, redisConfig, authConfig],
  }),

  TypeOrmModule.forRoot({
    type: 'postgres',
    host: dbConfig().database.host,
    port: dbConfig().database.port,
    username: dbConfig().database.user,
    password: dbConfig().database.pass,
    database: dbConfig().database.name,
    entities: [UsersAuth, UsersProfile],
    synchronize: false, // because we manually created schema
  }),
  /*
  TypeOrmModule.forRoot({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    entities: [UsersAuth, UsersProfile],
    synchronize: false, // because we manually created schema
  }),
  */

  TypeOrmModule.forFeature([UsersAuth, UsersProfile]),
    RedisModule,
    MatchmakingModule,
    AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
