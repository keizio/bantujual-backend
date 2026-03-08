import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { generateSecret, verify } from 'otplib';
import { User } from '../entities/user.entity';
import { UserSession } from '../entities/user-session.entity';
import {
  UpdateUserDto,
  ChangePasswordDto,
  TwoFactorStatusDto,
} from '../dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserSession)
    private sessionRepository: Repository<UserSession>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { googleId } });
  }

  async findByFacebookId(facebookId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { facebookId } });
  }

  async findByInstagramId(instagramId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { instagramId } });
  }

  async create(data: {
    email: string;
    passwordHash?: string;
    firstName: string;
    lastName: string;
    googleId?: string;
    facebookId?: string;
    instagramId?: string;
  }): Promise<User> {
    const user = this.userRepository.create({
      email: data.email,
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      googleId: data.googleId,
      facebookId: data.facebookId,
      instagramId: data.instagramId,
      emailVerifiedAt:
        data.googleId || data.facebookId || data.instagramId
          ? new Date()
          : undefined,
    });
    return this.userRepository.save(user);
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.userRepository.update(userId, { lastLoginAt: new Date() });
  }

  async setPasswordResetToken(
    userId: string,
    token: string,
    expires: Date,
  ): Promise<void> {
    await this.userRepository.update(userId, {
      resetPasswordToken: token,
      resetPasswordExpires: expires,
    });
  }

  async findByResetToken(token: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: {
        resetPasswordToken: token,
      },
    });
  }

  async resetPassword(userId: string, newPasswordHash: string): Promise<void> {
    await this.userRepository.update(userId, {
      passwordHash: newPasswordHash,
      resetPasswordToken: undefined,
      resetPasswordExpires: undefined,
    });
  }

  async getProfile(userId: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(
    userId: string,
    updateUserDto: UpdateUserDto,
  ): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<void> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    user.passwordHash = await bcrypt.hash(changePasswordDto.newPassword, 12);
    await this.userRepository.save(user);
  }

  async deleteAccount(userId: string): Promise<void> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.remove(user);
  }

  async uploadAvatar(userId: string, avatarUrl: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.avatar = avatarUrl;
    return this.userRepository.save(user);
  }

  async getTwoFactorStatus(userId: string): Promise<TwoFactorStatusDto> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.twoFactorEnabled) {
      return {
        enabled: true,
      };
    }

    const secret = generateSecret({ length: 20 });
    const otpauthUrl = `otpauth://totp/ChatNota:${user.email}?secret=${secret}&issuer=ChatNota`;

    return {
      enabled: false,
      secret: secret,
      otpauthUrl: otpauthUrl,
    };
  }

  async setupTwoFactor(
    userId: string,
    secret: string,
    code: string,
  ): Promise<TwoFactorStatusDto> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isValid = await verify({
      token: code,
      secret: secret,
    });

    if (!isValid || (typeof isValid === 'object' && !isValid.valid)) {
      throw new BadRequestException('Invalid verification code');
    }

    user.totpSecret = secret;
    user.twoFactorEnabled = true;
    await this.userRepository.save(user);

    return {
      enabled: true,
    };
  }

  async enableTwoFactor(
    userId: string,
    secret: string,
    code: string,
  ): Promise<TwoFactorStatusDto> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isValid = await verify({
      token: code,
      secret: secret,
    });

    if (!isValid || (typeof isValid === 'object' && !isValid.valid)) {
      throw new BadRequestException('Invalid verification code');
    }

    user.totpSecret = secret;
    user.twoFactorEnabled = true;
    await this.userRepository.save(user);

    return {
      enabled: true,
    };
  }

  async disableTwoFactor(
    userId: string,
    code: string,
  ): Promise<TwoFactorStatusDto> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.twoFactorEnabled) {
      throw new BadRequestException('2FA is not enabled');
    }

    const isValid = await verify({
      token: code,
      secret: user.totpSecret,
    });

    if (!isValid || (typeof isValid === 'object' && !isValid.valid)) {
      throw new BadRequestException('Invalid verification code');
    }

    user.totpSecret = '';
    user.twoFactorEnabled = false;
    await this.userRepository.save(user);

    return {
      enabled: false,
    };
  }

  async getSessions(userId: string): Promise<UserSession[]> {
    return this.sessionRepository.find({
      where: { userId, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async createSession(data: {
    userId: string;
    token: string;
    device: string;
    ipAddress: string;
    userAgent?: string;
    expiresAt: Date;
  }): Promise<UserSession> {
    const session = this.sessionRepository.create(data);
    return this.sessionRepository.save(session);
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, userId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    session.isActive = false;
    await this.sessionRepository.save(session);
  }

  async validateTwoFactor(userId: string, code: string): Promise<boolean> {
    const user = await this.findById(userId);
    if (!user || !user.twoFactorEnabled || !user.totpSecret) {
      return false;
    }

    const result = await verify({
      token: code,
      secret: user.totpSecret,
    });

    return typeof result === 'boolean' ? result : result.valid;
  }
}
