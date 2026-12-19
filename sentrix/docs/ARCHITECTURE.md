# Architecture

SENTRIX est séparé des applications existantes du dépôt HEC.

## Composants

- `frontend/` : application React/TypeScript servie par Vite en développement.
- `backend/` : API FastAPI avec SQLAlchemy et configuration Pydantic.
- `docker-compose.yml` : PostgreSQL pour le développement local.
- `docs/` : documentation du projet.

## Flux actuel

Le frontend appelle `GET /api/health` et les routes `/api/auth/*` via TanStack Query. L’API utilise PostgreSQL pour les utilisateurs et les sessions. Le cookie de session est envoyé avec `credentials: include`.

## Organisation backend

- `app/core/` : configuration, sécurité et connexion SQLAlchemy.
- `app/api/` : routes API et dépendances.
- `app/models/` : modèles SQLAlchemy.
- `app/schemas/` : schémas Pydantic.
- `app/services/` : services applicatifs.
- `app/migrations/` : migrations Alembic.
- `app/scanners/` : modules de scan défensif.
- `app/reports/` : génération de rapports.

Les services d’analyse ne seront activés qu’avec des domaines vérifiés et des protections contre les accès internes.
