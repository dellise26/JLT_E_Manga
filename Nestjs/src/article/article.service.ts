import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Article, ArticleCatalogueDto, ArticleFilterPayload, Categorie } from './model';
import { ArticleDisponibilite, ArticleTri } from './enum';
import { ArticleListException, ArticleNotFoundException } from './article.exception';

const PRIX_AFFICHE = 'ROUND(article.prix * (100 - COALESCE(promotion.pourcentage, 0)) / 100, 2)';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(Article) private readonly repository: Repository<Article>,
    @InjectRepository(Categorie) private readonly categorieRepository: Repository<Categorie>,
  ) {}

  async getAll(filter: ArticleFilterPayload): Promise<ArticleCatalogueDto[]> {
    try {
      const query = this.query();
      if (filter.recherche) {
        query.andWhere('(article.titre ILIKE :recherche OR article.isbn ILIKE :recherche)', { recherche: `%${filter.recherche}%` });
      }
      if (filter.type) {
        query.andWhere('article.type = :type', { type: filter.type });
      }
      if (filter.idCategorie) {
        query.andWhere('categorie.id_categorie = :id', { id: filter.idCategorie });
      }
      if (filter.prixMin) {
        query.andWhere(`${PRIX_AFFICHE} >= :prixMin`, { prixMin: filter.prixMin });
      }
      if (filter.prixMax) {
        query.andWhere(`${PRIX_AFFICHE} <= :prixMax`, { prixMax: filter.prixMax });
      }
      if (filter.disponibilite === 'en_stock') {
        query.andWhere('article.stock > 0');
      }
      if (filter.disponibilite === 'rupture') {
        query.andWhere('article.stock = 0');
      }
      if (filter.disponibilite === 'a_paraitre') {
        query.andWhere('article.date_sortie > CURRENT_DATE').orderBy('article.date_sortie', 'ASC');
      } else {
        query.andWhere('(article.date_sortie IS NULL OR article.date_sortie <= CURRENT_DATE)');
        switch (filter.tri) {
          case ArticleTri.PrixCroissant:
            query.orderBy('article.prix', 'ASC');
            break;
          case ArticleTri.PrixDecroissant:
            query.orderBy('article.prix', 'DESC');
            break;
          case ArticleTri.Titre:
            query.orderBy('article.titre', 'ASC');
            break;
          default:
            query.orderBy('article.date_ajout', 'DESC');
        }
      }
      const list = await query.getMany();
      return list.map((article) => this.toDto(article));
    } catch (e) {
      throw new ArticleListException();
    }
  }

  async detail(id: string): Promise<ArticleCatalogueDto> {
    const result = await this.query().andWhere('article.id_article = :id', { id }).getOne();
    if (!result) {
      throw new ArticleNotFoundException();
    }
    return this.toDto(result);
  }

  async getByIds(ids: string[]): Promise<ArticleCatalogueDto[]> {
    if (ids.length === 0) {
      return [];
    }
    const list = await this.query().andWhere('article.id_article IN (:...ids)', { ids }).getMany();
    return list.map((article) => this.toDto(article));
  }

  getCategories(): Promise<Categorie[]> {
    return this.categorieRepository.find({ order: { nom: 'ASC' } });
  }

  private query(): SelectQueryBuilder<Article> {
    return this.repository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.categorie', 'categorie')
      .leftJoinAndSelect('article.promotions', 'promotion', 'promotion.date_debut <= CURRENT_DATE AND promotion.date_fin >= CURRENT_DATE')
      .where('article.actif = true');
  }

  toDto(article: Article): ArticleCatalogueDto {
    const promotion = article.promotions?.[0];
    return {
      idArticle: article.id_article,
      idCategorie: article.categorie.id_categorie,
      nomCategorie: article.categorie.nom,
      titre: article.titre,
      description: article.description,
      type: article.type,
      isbn: article.isbn,
      prix: article.prix,
      prixPromotionnel: promotion ? Math.round(article.prix * (100 - promotion.pourcentage)) / 100 : null,
      image: article.image,
      dateSortie: article.date_sortie,
      stock: article.stock,
      disponibilite: this.getDisponibilite(article),
    };
  }

  private getDisponibilite(article: Article): ArticleDisponibilite {
    const today = new Date().toISOString().substring(0, 10);
    if (article.date_sortie && article.date_sortie > today) {
      return ArticleDisponibilite.Precommande;
    }
    if (article.stock === 0) {
      return ArticleDisponibilite.Rupture;
    }
    if (article.stock <= 10) {
      return ArticleDisponibilite.StockFaible;
    }
    return ArticleDisponibilite.EnStock;
  }
}
