# Architecture

SENTRIX est séparé des applications existantes du dépôt HEC.

## Composants

- `frontend/` : application React/TypeScript servie par Vite en développement.
- `backend/` : API FastAPI avec SQLAlchemy et configuration Pydantic.
- `docker-compose.yml` : PostgreSQL pour le développement local.
- `docs/` : documentation du projet.

## Flux actuel

Le frontend appelle `GET /api/health` via TanStack Query. L’API retourne son état et l’environnement configuré. La base de données est configurée mais n’est pas encore interrogée par cette phase.

## Organisation backend

- `app/core/` : configuration et connexion SQLAlchemy.
- `app/api/` : routes API.
- `app/models/` : modèles SQLAlchemy.
- `app/schemas/` : schémas Pydantic.
- `app/services/` : services applicatifs.
- `app/scanners/` : modules de scan défensif.
- `app/reports/` : génération de rapports.

Les services d’analyse ne seront activés qu’avec des domaines vérifiés et des protections contre les accès internes.
