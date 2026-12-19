# API

## Santé

`GET /api/health`

Réponse `200` :

```json
{
  "status": "ok",
  "environment": "development"
}
```

## Authentification

- `POST /api/auth/register` : crée un compte avec `email` et `password`, puis ouvre une session.
- `POST /api/auth/login` : vérifie les identifiants et ouvre une session.
- `POST /api/auth/logout` : supprime la session courante.
- `GET /api/auth/me` : retourne l’utilisateur courant.
- `GET /api/auth/sessions` : liste les sessions de l’utilisateur courant.
- `DELETE /api/auth/sessions/{session_id}` : révoque une session.

Les sessions utilisent le cookie HttpOnly `sentrix_session`. En développement, `SESSION_COOKIE_SECURE=false` permet le HTTP local ; il doit être activé en production HTTPS.

## Routes à venir

Les routes d’organisations, de domaines, d’analyses et de rapports seront documentées avec leurs phases d’implémentation.
