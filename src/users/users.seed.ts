import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UsersAuth } from './users-auth.entity';
import { UsersProfile } from './users-profile.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersSeed {
  constructor(
    @InjectRepository(UsersAuth)
    private readonly authRepo: Repository<UsersAuth>,
    @InjectRepository(UsersProfile)
    private readonly profileRepo: Repository<UsersProfile>,
  ) {}

  async run() {
    const passwordHash = await bcrypt.hash('password123', 10);

    const auth = this.authRepo.create({
      email: 'test@example.com',
      passwordHash,
      isVerified: true,
    });

    const savedAuth = await this.authRepo.save(auth);

    const profile = this.profileRepo.create({
      userId: savedAuth.id,
      username: 'testplayer',
      country: 'TH',
      bio: 'Hello world',
      preferences: { theme: 'dark' },
    });

    await this.profileRepo.save(profile);

    console.log('Seeded sample user:', savedAuth.id);
  }
}
