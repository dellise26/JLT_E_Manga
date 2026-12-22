BEGIN;

INSERT INTO categorie (nom) VALUES
    ('Shōnen'),
    ('Seinen'),
    ('Shōjo'),
    ('Figurines'),
    ('Accessoires')
ON CONFLICT (nom) DO NOTHING;

INSERT INTO article (id_categorie, titre, description, type, isbn, prix, stock, image, date_sortie, precommande)
SELECT c.id_categorie, a.titre, a.description, 'livre', a.isbn, a.prix, a.stock, a.image, a.date_sortie::date, a.precommande
FROM (VALUES
    ('One Piece — Tome 1',
     'Luffy rêve de devenir le roi des pirates. Après avoir mangé un fruit qui rend son corps élastique, il prend la mer à la recherche du One Piece.',
     '9782723488525', 6.95, 12, 'onepiece.jpg', NULL, false),
    ('Jujutsu Kaisen — Tome 1',
     'Yûji Itadori avale un objet maudit pour sauver ses amis. Il se retrouve lié à Sukuna, une puissante malédiction.',
     '9791032705544', 6.95, 3, 'jujutsu.jpg', NULL, false),
    ('Dragon Ball — Tome 1',
     'Son Goku rencontre Bulma, qui parcourt le monde à la recherche des sept Dragon Balls.',
     '9782723434621', 6.90, 8, 'dragonball.jpg', NULL, false),
    ('Naruto — Tome 1',
     'Naruto Uzumaki rêve de devenir Hokage, le chef de son village. Il doit d’abord faire ses preuves comme apprenti ninja.',
     '9782871294146', 6.85, 0, 'naruto.jpg', NULL, false)
) AS a (titre, description, isbn, prix, stock, image, date_sortie, precommande)
JOIN categorie c ON c.nom = 'Shōnen'
ON CONFLICT (isbn) DO NOTHING;

INSERT INTO article (id_categorie, titre, description, type, prix, stock, image)
SELECT c.id_categorie, 'Figurine Luffy',
       'Figurine de Monkey D. Luffy, le capitaine de l’équipage du Chapeau de paille.',
       'goodie', 34.90, 5, 'luffy.png'
FROM categorie c
WHERE c.nom = 'Figurines'
  AND NOT EXISTS (SELECT 1 FROM article WHERE titre = 'Figurine Luffy');

INSERT INTO article (id_categorie, titre, description, type, prix, stock, image)
SELECT c.id_categorie, 'Tote bag Jujutsu Kaisen',
       'Sac en toile aux couleurs de l’école d’exorcisme de Tokyo.',
       'goodie', 14.90, 20, NULL
FROM categorie c
WHERE c.nom = 'Accessoires'
  AND NOT EXISTS (SELECT 1 FROM article WHERE titre = 'Tote bag Jujutsu Kaisen');

INSERT INTO article (id_categorie, titre, description, type, prix, stock, date_sortie, precommande)
SELECT c.id_categorie, a.titre, a.description, a.type, a.prix, a.stock, CURRENT_DATE + a.jours, a.precommande
FROM (VALUES
    ('One Piece — Tome 111', 'Shōnen', 'livre', 'Nouveau tome des aventures de Luffy et de son équipage.', 7.20, 30, 18, true),
    ('Jujutsu Kaisen — Tome 30', 'Shōnen', 'livre', 'Nouveau tome de la série Jujutsu Kaisen.', 6.95, 25, 25, true),
    ('Dragon Ball Super — Tome 25', 'Shōnen', 'livre', 'Nouveau tome de la série Dragon Ball Super.', 6.99, 20, 45, true),
    ('Figurine Luffy Gear 5', 'Figurines', 'goodie', 'Figurine de Luffy dans sa forme Gear 5.', 24.90, 10, 60, true)
) AS a (titre, categorie, type, description, prix, stock, jours, precommande)
JOIN categorie c ON c.nom = a.categorie
WHERE NOT EXISTS (SELECT 1 FROM article WHERE titre = a.titre);

INSERT INTO promotion (id_article, pourcentage, date_debut, date_fin)
SELECT a.id_article, 20, CURRENT_DATE, CURRENT_DATE + 30
FROM article a
WHERE a.isbn = '9782723488525'
  AND NOT EXISTS (SELECT 1 FROM promotion p WHERE p.id_article = a.id_article);

COMMIT;
