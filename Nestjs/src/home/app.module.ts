import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { configManager } from '@common/config/config.manager';
import { APP_GUARD } from '@nestjs/core';
import { JwtGuard } from '@security/jwt';
import { SecurityModule } from '../security/security.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { ArticleModule } from '../article/article.module';
import { PanierModule } from '../panier/panier.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(configManager.getTypeOrmConfig()),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 5 }]),
    SecurityModule,
    ArticleModule,
    PanierModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtGuard,
    },
  ],
})
export class AppModule {}