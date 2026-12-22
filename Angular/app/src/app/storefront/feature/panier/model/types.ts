import { Article } from '../../catalogue/model/types';

export interface LignePanier {
  article: Article;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

export interface Panier {
  lignes: LignePanier[];
  nombreArticles: number;
  total: number;
}

export interface PanierAjoutPayload {
  idArticle: string;
  quantite: number;
}
