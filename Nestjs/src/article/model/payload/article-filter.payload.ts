import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsNumber, IsOptional, IsString, IsUUID, MaxLength, Min } from 'class-validator';
import { ArticleTri, ArticleType } from '../../enum';

export class ArticleFilterPayload {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  recherche?: string;

  @ApiPropertyOptional({ enum: ArticleType })
  @IsOptional()
  @IsEnum(ArticleType)
  type?: ArticleType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  idCategorie?: string;

  @ApiPropertyOptional({ enum: ['en_stock', 'rupture', 'a_paraitre'] })
  @IsOptional()
  @IsIn(['en_stock', 'rupture', 'a_paraitre'])
  disponibilite?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  prixMin?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  prixMax?: number;

  @ApiPropertyOptional({ enum: ArticleTri })
  @IsOptional()
  @IsEnum(ArticleTri)
  tri?: ArticleTri;
}
