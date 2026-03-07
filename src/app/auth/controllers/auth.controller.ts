import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  Query,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { AuthService } from '../services/auth.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import type { IAuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';

interface GoogleTokenResponse {
  access_token: string;
  id_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
  refresh_token?: string;
}

interface GoogleUserInfo {
  id: string;
  email: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
}

interface JwtPayload {
  sub: string;
  email: string;
  aud: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Get('google')
  @ApiOperation({ summary: 'Get Google OAuth URL' })
  @ApiResponse({ status: 200, description: 'Google OAuth URL' })
  getGoogleAuthUrl() {
    const clientId = this.configService.get('GOOGLE_CLIENT_ID');
    const redirectUri = this.configService.get(
      'GOOGLE_CALLBACK_URL',
      'http://localhost:3000/auth/google/callback',
    );
    const scope = encodeURIComponent('openid email profile');

    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline`;

    return { url: googleAuthUrl };
  }

  @Get('google/callback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Google OAuth callback' })
  @ApiQuery({ name: 'code', required: true })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async googleCallback(@Query('code') code: string) {
    const { googleClientId, googleClientSecret } = this.getGoogleCredentials();

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: googleClientId,
        client_secret: googleClientSecret,
        redirect_uri: this.configService.get(
          'GOOGLE_CALLBACK_URL',
          'http://localhost:3000/auth/google/callback',
        ),
        grant_type: 'authorization_code',
      }),
    });

    const tokens = (await tokenResponse.json()) as GoogleTokenResponse;

    const userResponse = await fetch(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      },
    );

    const googleUser = (await userResponse.json()) as GoogleUserInfo;

    return this.authService.loginWithGoogle({
      googleId: googleUser.id,
      email: googleUser.email,
      firstName: googleUser.given_name || '',
      lastName: googleUser.family_name || '',
      avatar: googleUser.picture,
    });
  }

  @Post('google/token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Exchange Google ID token for app tokens' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async googleTokenExchange(@Body() body: { idToken: string }) {
    const { googleClientId } = this.getGoogleCredentials();

    const googleCertsResponse = await fetch(
      'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
    );
    const googleCerts = (await googleCertsResponse.json()) as Record<
      string,
      string
    >;

    let decodedToken: JwtPayload | null = null;

    for (const key of Object.values(googleCerts)) {
      try {
        decodedToken = jwt.verify(body.idToken, key, {
          algorithms: ['RS256'],
        }) as JwtPayload;
        break;
      } catch {
        continue;
      }
    }

    if (!decodedToken) {
      throw new Error('Invalid token');
    }

    if (decodedToken.aud !== googleClientId) {
      throw new Error('Invalid token audience');
    }

    return this.authService.loginWithGoogle({
      googleId: decodedToken.sub,
      email: decodedToken.email,
      firstName: decodedToken.given_name || '',
      lastName: decodedToken.family_name || '',
      avatar: decodedToken.picture,
    });
  }

  @Post('webhook/google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Google webhook callback for OAuth' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async googleWebhook(
    @Body()
    body: {
      googleId: string;
      email: string;
      firstName: string;
      lastName: string;
      avatar?: string;
    },
  ) {
    return this.authService.loginWithGoogle({
      googleId: body.googleId,
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      avatar: body.avatar,
    });
  }

  private getGoogleCredentials() {
    return {
      googleClientId: this.configService.get('GOOGLE_CLIENT_ID', ''),
      googleClientSecret: this.configService.get('GOOGLE_CLIENT_SECRET', ''),
    };
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiBody({ type: RegisterDto })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: LoginDto })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Logout current user' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(@Auth() req: IAuthenticatedRequest) {
    return this.authService.logout(req.user.id);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async refresh(@Body() body: { refreshToken: string }) {
    return this.authService.refreshToken(body.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  async getProfile(@Auth() req: IAuthenticatedRequest) {
    return this.authService.getProfile(req.user.id);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset' })
  @ApiResponse({ status: 200, description: 'Password reset email sent' })
  async forgotPassword(@Body() body: { email: string }) {
    return this.authService.forgotPassword(body.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token' })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async resetPassword(@Body() body: { token: string; newPassword: string }) {
    return this.authService.resetPassword(body.token, body.newPassword);
  }
}
