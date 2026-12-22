import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ArticleService } from '../article/article.service';
import { ArticleDisponibilite } from '../article/enum';
import { Article, ArticleCatalogueDto } from '../article/model';
import { Utilisateur } from '../security/model';
import { ArticlePanier, PanierAjoutPayload, PanierDto } from './model';
import {
  PanierArticleIndisponibleException,
  PanierPrecommandeLimiteException,
  PanierQuantiteInvalideException,
  PanierVideException,
} from './panier.exception';

const LIMITE_PRECOMMANDE = 5;

@Injectable()
export class PanierService {
  constructor(
    @InjectRepository(ArticlePanier) private readonly repository: Repository<ArticlePanier>,
    private readonly articleService: ArticleService,
    private readonly dataSource: DataSource,
  ) {}

  async detail(user: Utilisateur): Promise<PanierDto> {
    const rows = await this.repository.find({ where: { id_utilisateur: user.id_utilisateur }, order: { date_ajout: 'ASC' } });
    const articles = await this.articleService.getByIds(rows.map((row) => row.id_article));
    const lignes = rows
      .filter((row) => articles.some((a) => a.idArticle === row.id_article))
      .map((row) => {
        const article = articles.find((a) => a.idArticle === row.id_article)!;
        const prixUnitaire = article.prixPromotionnel ?? article.prix;
        return { article, quantite: row.quantite, prixUnitaire, sousTotal: Math.round(prixUnitaire * row.quantite * 100) / 100 };
      });
    return {
      lignes,
      nombreArticles: lignes.reduce((total, ligne) => total + ligne.quantite, 0),
      total: Math.round(lignes.reduce((total, ligne) => total + ligne.sousTotal, 0) * 100) / 100,
    };
  }

  async create(user: Utilisateur, payload: PanierAjoutPayload): Promise<PanierDto> {
    const article = await this.articleService.detail(payload.idArticle);
    if (article.stock === 0) {
      throw new PanierArticleIndisponibleException();
    }
    const row = await this.repository.findOneBy({ id_utilisateur: user.id_utilisateur, id_article: payload.idArticle });
    const quantite = (row?.quantite ?? 0) + payload.quantite;
    this.verifierQuantite(article, quantite);
    await this.repository.save({ ...row, id_utilisateur: user.id_utilisateur, id_article: payload.idArticle, quantite });
    return this.detail(user);
  }

  async update(user: Utilisateur, payload: PanierAjoutPayload): Promise<PanierDto> {
    const row = await this.repository.findOneBy({ id_utilisateur: user.id_utilisateur, id_article: payload.idArticle });
    if (!row) {
      throw new PanierArticleIndisponibleException();
    }
    const article = await this.articleService.detail(payload.idArticle);
    this.verifierQuantite(article, payload.quantite);
    row.quantite = payload.quantite;
    await this.repository.save(row);
    return this.detail(user);
  }

  async delete(user: Utilisateur, idArticle: string): Promise<PanierDto> {
    await this.repository.delete({ id_utilisateur: user.id_utilisateur, id_article: idArticle });
    return this.detail(user);
  }

  async valider(user: Utilisateur): Promise<void> {
    const panier = await this.detail(user);
    if (panier.lignes.length === 0) {
      throw new PanierVideException();
    }
    const lignes = [...panier.lignes].sort((a, b) => a.article.idArticle.localeCompare(b.article.idArticle));
    await this.dataSource.transaction(async (manager) => {
      for (const ligne of lignes) {
        const article = await manager.findOne(Article, {
          where: { id_article: ligne.article.idArticle },
          lock: { mode: 'pessimistic_write' },
          loadEagerRelations: false,
        });
        if (!article || !article.actif || article.stock < ligne.quantite) {
          throw new PanierArticleIndisponibleException();
        }
        await manager.update(Article, { id_article: article.id_article }, { stock: article.stock - ligne.quantite });
      }
      await manager.delete(ArticlePanier, { id_utilisateur: user.id_utilisateur });
    });
  }

  private verifierQuantite(article: ArticleCatalogueDto, quantite: number): void {
    if (article.disponibilite === ArticleDisponibilite.Precommande && quantite > LIMITE_PRECOMMANDE) {
      throw new PanierPrecommandeLimiteException();
    }
    if (quantite > article.stock) {
      throw new PanierQuantiteInvalideException();
    }
  }
}
