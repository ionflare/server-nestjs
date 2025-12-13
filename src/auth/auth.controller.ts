import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UsePipes,
  ValidationPipe,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtGuard } from './jwt-auth.guard';
import type { Response, Request } from 'express';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { CurrentUser } from 'src/users/user.decorator';


@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) { }

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, accessToken, refreshId } = await this.auth.login(dto);

    // HttpOnly cookies
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
    });

    res.cookie('refresh_id', refreshId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
    });

    return { user };
  }

  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshId = req.cookies['refresh_id'];
    const { accessToken } = await this.auth.refresh(refreshId);

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
    });

    return { accessToken };
  }

  @Get('me')
  @UseGuards(JwtGuard)
  me(@CurrentUser() user: any) {
    // You may want to load full profile from DB instead
    return {
      id: user.sub,
      email: user.email,
      // optionally query UsersService to include profile.username here
    };
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshId = req.cookies['refresh_id'];
    await this.auth.logout(refreshId);

    res.clearCookie('access_token');
    res.clearCookie('refresh_id');

    return { ok: true };
  }
}
