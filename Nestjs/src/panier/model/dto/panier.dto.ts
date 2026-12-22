import { ApiProperty } from '@nestjs/swagger';
import { ArticleCatalogueDto } from '../../../article/model/dto';

export class LignePanierDto {
  @ApiProperty()
  article: ArticleCatalogueDto;

  @ApiProperty()
  quantite: number;

  @ApiProperty()
  prixUnitaire: number;

  @ApiProperty()
  sousTotal: number;
}

export class PanierDto {
  @ApiProperty({ type: [LignePanierDto] })
  lignes: LignePanierDto[];

  @ApiProperty()
  nombreArticles: number;

  @ApiProperty()
  total: number;
}
