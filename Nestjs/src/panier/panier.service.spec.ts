import { PanierService } from './panier.service';
import { ArticleDisponibilite } from '../article/enum';
import {
  PanierArticleIndisponibleException,
  PanierPrecommandeLimiteException,
  PanierQuantiteInvalideException,
  PanierVideException,
} from './panier.exception';

describe('PanierService', () => {
  const user: any = { id_utilisateur: 'user-1' };
  const article = (stock: number) => ({
    idArticle: 'article-1',
    prix: 10,
    prixPromotionnel: null,
    stock,
    disponibilite: stock === 0 ? ArticleDisponibilite.Rupture : ArticleDisponibilite.EnStock,
  });
  let repository: any;
  let articleService: any;
  let manager: any;
  let service: PanierService;

  beforeEach(() => {
    repository = { find: jest.fn().mockResolvedValue([]), findOneBy: jest.fn(), save: jest.fn(), delete: jest.fn() };
    articleService = { detail: jest.fn(), getByIds: jest.fn().mockResolvedValue([]) };
    manager = { findOne: jest.fn(), update: jest.fn(), delete: jest.fn() };
    const dataSource: any = { transaction: jest.fn((fn) => fn(manager)) };
    service = new PanierService(repository, articleService, dataSource);
  });

  it('ajoute un article au panier', async () => {
    articleService.detail.mockResolvedValue(article(5));
    await service.create(user, { idArticle: 'article-1', quantite: 2 });
    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ quantite: 2 }));
  });

  it('refuse une quantité plus grande que le stock', async () => {
    articleService.detail.mockResolvedValue(article(3));
    repository.findOneBy.mockResolvedValue({ quantite: 2 });
    await expect(service.create(user, { idArticle: 'article-1', quantite: 2 })).rejects.toBeInstanceOf(PanierQuantiteInvalideException);
  });

  it('refuse un article en rupture', async () => {
    articleService.detail.mockResolvedValue(article(0));
    await expect(service.create(user, { idArticle: 'article-1', quantite: 1 })).rejects.toBeInstanceOf(PanierArticleIndisponibleException);
  });

  it('accepte un article en précommande', async () => {
    articleService.detail.mockResolvedValue({ ...article(5), disponibilite: ArticleDisponibilite.Precommande });
    repository.findOneBy.mockResolvedValue(null);
    await service.create(user, { idArticle: 'article-1', quantite: 1 });
    expect(repository.save).toHaveBeenCalled();
  });

  it('limite une précommande à 5 exemplaires', async () => {
    articleService.detail.mockResolvedValue({ ...article(30), disponibilite: ArticleDisponibilite.Precommande });
    repository.findOneBy.mockResolvedValue({ quantite: 4 });
    await service.create(user, { idArticle: 'article-1', quantite: 1 });
    await expect(service.create(user, { idArticle: 'article-1', quantite: 2 })).rejects.toBeInstanceOf(PanierPrecommandeLimiteException);
    await expect(service.update(user, { idArticle: 'article-1', quantite: 6 })).rejects.toBeInstanceOf(PanierPrecommandeLimiteException);
  });

  it('retire les articles du stock à la validation', async () => {
    repository.find.mockResolvedValue([{ id_article: 'article-1', quantite: 2 }]);
    articleService.getByIds.mockResolvedValue([article(5)]);
    manager.findOne.mockResolvedValue({ id_article: 'article-1', stock: 5, actif: true });
    await service.valider(user);
    expect(manager.update).toHaveBeenCalledWith(expect.anything(), { id_article: 'article-1' }, { stock: 3 });
    expect(manager.delete).toHaveBeenCalled();
  });

  it('refuse la validation si le stock a changé', async () => {
    repository.find.mockResolvedValue([{ id_article: 'article-1', quantite: 2 }]);
    articleService.getByIds.mockResolvedValue([article(5)]);
    manager.findOne.mockResolvedValue({ id_article: 'article-1', stock: 1, actif: true });
    await expect(service.valider(user)).rejects.toBeInstanceOf(PanierArticleIndisponibleException);
    expect(manager.update).not.toHaveBeenCalled();
  });

  it('refuse un panier vide', async () => {
    await expect(service.valider(user)).rejects.toBeInstanceOf(PanierVideException);
  });
});
