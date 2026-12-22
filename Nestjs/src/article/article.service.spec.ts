import { ArticleService } from './article.service';
import { ArticleDisponibilite } from './enum';

describe('ArticleService', () => {
  const service = new ArticleService({} as any, {} as any);
  const article = (data: any): any => ({
    id_article: 'article-1',
    categorie: { id_categorie: 'cat-1', nom: 'Shōnen' },
    prix: 6.95,
    stock: 10,
    precommande: false,
    date_sortie: null,
    promotions: [],
    ...data,
  });

  it('calcule le prix promotionnel', () => {
    expect(service.toDto(article({ promotions: [{ pourcentage: 20 }] })).prixPromotionnel).toBe(5.56);
  });

  it('calcule la disponibilité', () => {
    expect(service.toDto(article({ stock: 11 })).disponibilite).toBe(ArticleDisponibilite.EnStock);
    expect(service.toDto(article({ stock: 10 })).disponibilite).toBe(ArticleDisponibilite.StockFaible);
    expect(service.toDto(article({ stock: 0 })).disponibilite).toBe(ArticleDisponibilite.Rupture);
    expect(service.toDto(article({ date_sortie: '2999-01-01' })).disponibilite).toBe(ArticleDisponibilite.Precommande);
  });
});
