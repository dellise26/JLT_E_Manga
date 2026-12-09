import { ApiProperty } from '@nestjs/swagger';
import { ArticleCatalogueDto } from './article-catalogue.dto';

export class ArticleAdminDto extends ArticleCatalogueDto {
  @ApiProperty({ type: 'integer', minimum: 0 })
  stock: number;

  @ApiProperty()
  precommande: boolean;

  @ApiProperty()
  actif: boolean;
}
