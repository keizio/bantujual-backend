import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
  Post,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from '../services/users.service';
import {
  UpdateUserDto,
  ChangePasswordDto,
  Setup2FaDto,
  Enable2FaDto,
  Disable2FaDto,
  TwoFactorStatusDto,
  SessionResponseDto,
} from '../dto/update-user.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import type { IAuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  async getProfile(@Auth() req: IAuthenticatedRequest) {
    return this.usersService.getProfile(req.user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ status: 200, description: 'User profile updated' })
  @ApiBody({ type: UpdateUserDto })
  async updateProfile(
    @Auth() req: IAuthenticatedRequest,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.updateProfile(req.user.id, updateUserDto);
  }

  @Patch('password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid current password' })
  @ApiBody({ type: ChangePasswordDto })
  async changePassword(
    @Auth() req: IAuthenticatedRequest,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    await this.usersService.changePassword(req.user.id, changePasswordDto);
    return { message: 'Password changed successfully' };
  }

  @Delete('account')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user account' })
  @ApiResponse({ status: 204, description: 'Account deleted successfully' })
  async deleteAccount(@Auth() req: IAuthenticatedRequest) {
    await this.usersService.deleteAccount(req.user.id);
  }

  @Post('avatar')
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiResponse({ status: 201, description: 'Avatar uploaded successfully' })
  async uploadAvatar(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: { avatarUrl: string },
  ) {
    return this.usersService.uploadAvatar(req.user.id, body.avatarUrl);
  }

  @Get('2fa')
  @ApiOperation({ summary: 'Get 2FA status' })
  @ApiResponse({
    status: 200,
    description: '2FA status retrieved',
    type: TwoFactorStatusDto,
  })
  async getTwoFactorStatus(@Auth() req: IAuthenticatedRequest) {
    return this.usersService.getTwoFactorStatus(req.user.id);
  }

  @Post('2fa/setup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Setup authenticator' })
  @ApiResponse({
    status: 200,
    description: '2FA setup completed',
    type: TwoFactorStatusDto,
  })
  @ApiBody({ type: Setup2FaDto })
  async setupTwoFactor(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: Setup2FaDto & { secret: string },
  ) {
    return this.usersService.setupTwoFactor(
      req.user.id,
      body.secret,
      body.code,
    );
  }

  @Post('2fa/enable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enable 2FA' })
  @ApiResponse({
    status: 200,
    description: '2FA enabled successfully',
    type: TwoFactorStatusDto,
  })
  @ApiBody({ type: Enable2FaDto })
  async enableTwoFactor(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: Enable2FaDto & { secret: string },
  ) {
    return this.usersService.enableTwoFactor(
      req.user.id,
      body.secret,
      body.code,
    );
  }

  @Post('2fa/disable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Disable 2FA' })
  @ApiResponse({
    status: 200,
    description: '2FA disabled successfully',
    type: TwoFactorStatusDto,
  })
  @ApiBody({ type: Disable2FaDto })
  async disableTwoFactor(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: Disable2FaDto,
  ) {
    return this.usersService.disableTwoFactor(req.user.id, body.code);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get active sessions' })
  @ApiResponse({
    status: 200,
    description: 'Sessions retrieved',
    type: [SessionResponseDto],
  })
  async getSessions(@Auth() req: IAuthenticatedRequest) {
    return this.usersService.getSessions(req.user.id);
  }

  @Delete('sessions/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoke session' })
  @ApiResponse({ status: 204, description: 'Session revoked' })
  @ApiParam({ name: 'id', description: 'Session ID' })
  async revokeSession(
    @Auth() req: IAuthenticatedRequest,
    @Param('id') id: string,
  ) {
    await this.usersService.revokeSession(req.user.id, id);
  }
}
