export interface Article {
  idArticle: string;
  idCategorie: string;
  nomCategorie: string;
  titre: string;
  description: string | null;
  type: 'livre' | 'goodie';
  isbn: string | null;
  prix: number;
  prixPromotionnel: number | null;
  image: string | null;
  dateSortie: string | null;
  stock: number;
  disponibilite: 'en_stock' | 'stock_faible' | 'rupture' | 'precommande';
}

export interface Categorie {
  id_categorie: string;
  nom: string;
}

export interface ArticleFilter {
  recherche?: string;
  type?: string;
  idCategorie?: string;
  disponibilite?: string;
  prixMin?: string;
  prixMax?: string;
  tri?: string;
}
