import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { Token, Utilisateur } from './model';
import { TokenService } from './jwt/token.service';
import { SecurityService } from './service/security.service';
import { GoogleAuthService } from './service/google-auth.service';
import { SecurityController } from './security.controller';
import { configManager } from '@common/config';
import { ConfigKey } from '@common/config/enum';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    MailModule,
    JwtModule.register({
      global: true,
      secret: configManager.getValue(ConfigKey.JWT_TOKEN_SECRET),
      signOptions: {
        expiresIn: configManager.getValue(ConfigKey.JWT_TOKEN_EXPIRE_IN) as any,
      },
    }),
    TypeOrmModule.forFeature([Utilisateur, Token]),
  ],
  exports: [SecurityService],
  providers: [SecurityService, GoogleAuthService, TokenService],
  controllers: [SecurityController],
})
export class SecurityModule {}