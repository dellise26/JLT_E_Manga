import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleModule } from '../article/article.module';
import { ArticlePanier } from './model/entity';
import { PanierController } from './panier.controller';
import { PanierService } from './panier.service';

@Module({
  imports: [TypeOrmModule.forFeature([ArticlePanier]), ArticleModule],
  controllers: [PanierController],
  providers: [PanierService],
})
export class PanierModule {}
