# Site web JLT E-Manga

Angular affiche l’accueil public et l’espace compte de Junior – Le Terrible.

Avec une version récente de Node.js 22 (au moins 22.22.3), lancer :

```sh
npm ci
npm start
```

Ouvrir `http://localhost:4200`. Lancer l’API NestJS en parallèle sur le port 2023 pour utiliser l’inscription et la connexion.

```sh
npm run build
```

Apache sert le build `dist/app/browser` et transmet les requêtes `/api/` vers NestJS.
