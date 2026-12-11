export type CatalogueProductType = 'livre' | 'goodie';

export interface CatalogueProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  type: CatalogueProductType;
  category: string;
  inStock: boolean;
  description: string;
  author?: string;
  publisher?: string;
  volume?: number;
  isbn?: string;
}

export const onePiece: CatalogueProduct = {
  id: 'one-piece', name: 'One Piece — Tome 1', image: 'onepiece.jpg', price: 7.99,
  type: 'livre', category: 'Aventure', inStock: true, isbn: '9782723488525',
  author: 'Eiichiro Oda', publisher: 'Glénat', volume: 1,
  description: 'Luffy rêve de devenir le roi des pirates. Après avoir mangé un fruit qui rend son corps élastique, il prend la mer à la recherche du One Piece.',
};

export const jujutsu: CatalogueProduct = {
  id: 'jujutsu-kaisen', name: 'Jujutsu Kaisen — Tome 1', image: 'jujutsu.jpg', price: 7.95,
  type: 'livre', category: 'Fantastique', inStock: true, isbn: '9791032705544',
  author: 'Gege Akutami', publisher: 'Ki-oon', volume: 1,
  description: 'Yûji Itadori avale un objet maudit pour sauver ses amis. Il se retrouve lié à Sukuna, une puissante malédiction, et découvre le monde des exorcistes.',
};

export const dragonBall: CatalogueProduct = {
  id: 'dragon-ball', name: 'Dragon Ball — Tome 1', image: 'dragonball.jpg', price: 7.90,
  type: 'livre', category: 'Aventure', inStock: true, isbn: '9782723434621',
  author: 'Akira Toriyama', publisher: 'Glénat', volume: 1,
  description: 'Son Goku rencontre Bulma, qui parcourt le monde à la recherche des sept Dragon Balls. Réunies, ces boules permettraient d’exaucer un vœu.',
};

export const naruto: CatalogueProduct = {
  id: 'naruto', name: 'Naruto — Tome 1', image: 'naruto.jpg', price: 7.90,
  type: 'livre', category: 'Action', inStock: false, isbn: '9782871294146',
  author: 'Masashi Kishimoto', publisher: 'Kana', volume: 1,
  description: 'Naruto Uzumaki rêve de devenir Hokage, le chef de son village. Pour y arriver, il doit d’abord faire ses preuves comme apprenti ninja.',
};

export const luffy: CatalogueProduct = {
  id: 'figurine-luffy', name: 'Figurine Luffy', image: 'luffy.png', price: 34.90,
  type: 'goodie', category: 'Figurines', inStock: true,
  description: 'Figurine de Monkey D. Luffy, le capitaine de l’équipage du Chapeau de paille dans One Piece.',
};

export const catalogueProducts: readonly CatalogueProduct[] = [
  onePiece, jujutsu, dragonBall, naruto, luffy,
];

export const cataloguePrice = new Intl.NumberFormat('fr-BE', {
  style: 'currency',
  currency: 'EUR',
});
