import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ArticleType } from './article-catalogue.dto';

export class SaveArticleDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  idCategorie: string;

  @ApiProperty({ maxLength: 255 })
  @IsString()
  @Matches(/\S/, { message: 'Le titre doit contenir au moins un caractère.' })
  @MaxLength(255)
  titre: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiProperty({ enum: ArticleType })
  @IsEnum(ArticleType)
  type: ArticleType;

  @ApiPropertyOptional({ type: String, maxLength: 20, nullable: true })
  @IsOptional()
  @IsString()
  @Matches(/\S/, { message: 'L’ISBN doit contenir au moins un caractère.' })
  @MaxLength(20)
  isbn?: string | null;

  @ApiProperty({ minimum: 0, maximum: 99999999.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  prix: number;

  @ApiProperty({ type: 'integer', minimum: 0, maximum: 2147483647 })
  @IsInt()
  @Min(0)
  @Max(2147483647)
  stock: number;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  image?: string | null;

  @ApiPropertyOptional({ type: String, format: 'date', nullable: true })
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La date de sortie doit suivre le format AAAA-MM-JJ.',
  })
  dateSortie?: string | null;

  @ApiProperty()
  @IsBoolean()
  precommande: boolean;

  @ApiProperty()
  @IsBoolean()
  actif: boolean;
}
