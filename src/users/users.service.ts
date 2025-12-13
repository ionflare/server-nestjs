import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { UsersAuth } from './users-auth.entity';
import { Repository } from 'typeorm';
import { UsersProfile } from './users-profile.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UsersAuth)
    private readonly authRepo: Repository<UsersAuth>,

    @InjectRepository(UsersProfile)
    private readonly profileRepo: Repository<UsersProfile>,
  ) {}

  async findByEmail(email: string) {
    return this.authRepo.findOne({ where: { email }, relations: ['profile'] });
  }

  async findById(id: string) {
    return this.authRepo.findOne({ where: { id }, relations: ['profile'] });
  }

  async createUser(params: {
    email: string;
    passwordHash: string;
    username: string;
  }) {
    const auth = this.authRepo.create({
      email: params.email,
      passwordHash: params.passwordHash,
      isVerified: true,
    });

    const savedAuth = await this.authRepo.save(auth);

    const profile = this.profileRepo.create({
      userId: savedAuth.id,
      username: params.username,
    });

    await this.profileRepo.save(profile);

    return savedAuth;
  }
}
