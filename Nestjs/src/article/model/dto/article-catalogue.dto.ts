import { ApiProperty } from '@nestjs/swagger';

export enum ArticleType {
  Livre = 'livre',
  Goodie = 'goodie',
}

export enum ArticleDisponibilite {
  EnStock = 'en_stock',
  StockFaible = 'stock_faible',
  Rupture = 'rupture',
  Precommande = 'precommande',
}

export class ArticleCatalogueDto {
  @ApiProperty({ format: 'uuid' })
  idArticle: string;

  @ApiProperty({ format: 'uuid' })
  idCategorie: string;

  @ApiProperty()
  titre: string;

  @ApiProperty({ type: String, nullable: true })
  description: string | null;

  @ApiProperty({ enum: ArticleType })
  type: ArticleType;

  @ApiProperty({ type: String, nullable: true })
  isbn: string | null;

  @ApiProperty({ description: 'Prix TTC avant remise, en euros.' })
  prix: number;

  @ApiProperty({ type: Number, nullable: true })
  prixPromotionnel: number | null;

  @ApiProperty({ type: String, nullable: true })
  image: string | null;

  @ApiProperty({ type: String, format: 'date', nullable: true })
  dateSortie: string | null;

  @ApiProperty({ enum: ArticleDisponibilite })
  disponibilite: ArticleDisponibilite;
}
