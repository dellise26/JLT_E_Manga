# API JLT E-Manga

API NestJS du projet Junior – Le Terrible. Elle utilise PostgreSQL via TypeORM.

## Démarrer en local

1. Préparer une base de développement PostgreSQL et créer un fichier `.env` dans ce dossier.
2. Renseigner `DB_TYPE=postgres`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE` et `DB_SYNC`.
3. Renseigner les deux secrets JWT distincts et leurs durées (`JWT_TOKEN_SECRET`, `JWT_TOKEN_EXPIRE_IN`, `JWT_REFRESH_TOKEN_SECRET`, `JWT_REFRESH_TOKEN_EXPIRE_IN`). Utiliser `APP_PORT=2023` et `APP_BASE_URL=/api`.

```sh
npm ci
npm run start:dev
```

Swagger est accessible sur `http://localhost:2023/docs`. La route `GET /api/health` vérifie que l’API répond.

## Tests et build

```sh
npm test -- --runInBand
npm run test:e2e -- --runInBand
npm run build
```

L’authentification actuelle utilise `credential` et `token`. Garder `DB_SYNC=false` sur le VPS.
