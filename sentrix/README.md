# SENTRIX

Plateforme SaaS de surveillance défensive de la sécurité web, intégrée au dépôt HEC.

## Phase 1 actuelle

- Architecture frontend React/TypeScript/Vite et backend FastAPI.
- Configuration par variables d’environnement.
- PostgreSQL pour le développement local.
- Endpoint de santé `GET /api/health`.
- Page frontend connectée à cet endpoint.
- Tests backend et frontend, lint, typecheck et build.

L’authentification, les organisations, les domaines, les scans, les rapports PDF et le déploiement public ne sont pas implémentés dans cette phase.

## Stack

- Frontend : React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query.
- Backend : Python, FastAPI, Pydantic, SQLAlchemy, Alembic.
- Base de données : PostgreSQL.
- Tests : Pytest, Vitest, Testing Library.

## Configuration locale

Prérequis : Node.js 22, Python 3.12 et Docker avec le plugin Compose.

Depuis `sentrix/` :

```bash
cp .env.example .env
```

Remplace la valeur `replace-me` de `POSTGRES_PASSWORD` et de `DATABASE_URL` par un mot de passe local. Ne jamais committer `.env`.

Démarre PostgreSQL uniquement sur le loopback :

```bash
docker compose up -d postgres
```

Dans un terminal, lance le backend :

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Dans un autre terminal, lance le frontend :

```bash
cd frontend
npm ci
npm run dev -- --host 127.0.0.1
```

## Vérifications

Backend :

```bash
cd backend
pytest
```

Frontend :

```bash
cd frontend
npm run lint
npm run test
npm run build
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API](docs/API.md)
- [Sécurité](docs/SECURITY.md)
- [Déploiement](docs/DEPLOYMENT.md)
- [Contribution](docs/CONTRIBUTING.md)
