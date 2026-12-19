# SENTRIX

Plateforme SaaS de surveillance défensive de la sécurité web, intégrée au dépôt HEC.

## Phase actuelle : socle d’authentification

- Architecture frontend React/TypeScript/Vite et backend FastAPI.
- Configuration par variables d’environnement.
- PostgreSQL pour le développement local.
- Endpoint de santé `GET /api/health`.
- Inscription, connexion, déconnexion et profil courant.
- Sessions persistantes avec liste et révocation.
- Mots de passe hachés avec Argon2 et jetons de session hachés en base.
- Tests backend et frontend, lint, typecheck et build.

La vérification d’e-mail, la réinitialisation du mot de passe, la gestion du profil, la suppression du compte, les organisations, les domaines, les scans, les rapports PDF et le déploiement public ne sont pas implémentés.

## Stack

- Frontend : React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, React Hook Form, Zod.
- Backend : Python, FastAPI, Pydantic, SQLAlchemy, Alembic.
- Base de données : PostgreSQL.
- Tests : Pytest, Vitest, Testing Library.

## Configuration locale

Prérequis : Node.js 22, Python 3.12 et PostgreSQL ou Docker avec le plugin Compose.

Depuis `sentrix/` :

```bash
cp .env.example .env
```

Renseigne `POSTGRES_PASSWORD` et `DATABASE_URL` avec un mot de passe local. Ne jamais committer `.env`.

Avec Docker, démarre PostgreSQL uniquement sur le loopback :

```bash
docker compose up -d postgres
```

Dans un terminal, lance le backend :

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
alembic upgrade head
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
