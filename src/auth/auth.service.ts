import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { RedisService } from 'src/redis/redis.service';
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly redis: RedisService,
  ) {}

  // 1. Register
  async register(dto: RegisterDto) {
    const exists = await this.users.findByEmail(dto.email);
    if (exists) throw new BadRequestException('Email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 10);

    return this.users.createUser({
      email: dto.email,
      passwordHash,
      username: dto.username,
    });
  }

  // 2. Login
  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    // access token
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
    });

    // refresh token (UUID)
    const refreshId = crypto.randomUUID();
    await this.redis.getClient().set(
      `refresh:${refreshId}`,
      user.id,
      'EX',
      60 * 60 * 24 * 7, // 7 days
    );

    return { user, accessToken, refreshId };
  }

  // 3. Refresh
  async refresh(refreshId: string) {
    const userId = await this.redis.getClient().get(`refresh:${refreshId}`);
    if (!userId) throw new UnauthorizedException('Invalid refresh');

    const accessToken = await this.jwt.signAsync({
      sub: userId,
    });

    return { accessToken };
  }

  // 4. Logout
  async logout(refreshId: string) {
    await this.redis.getClient().del(`refresh:${refreshId}`);
    return { ok: true };
  }
}
