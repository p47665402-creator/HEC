# Sécurité

## Authentification

- Les mots de passe sont hachés avec Argon2.
- Seuls les hachages SHA-256 des jetons de session sont stockés.
- Le jeton brut est transmis dans un cookie HttpOnly avec `SameSite=Lax`.
- Les sessions expirent après la durée configurée et peuvent être révoquées.
- Les routes protégées vérifient l’utilisateur côté backend.

## Développement local

Les services sont liés au loopback et `.env` est exclu de Git. En production HTTPS, `SESSION_COOKIE_SECURE` doit être activé.

## Exigences pour les scans

Aucun scan n’est implémenté. Les futures analyses devront :

- Analyser uniquement les domaines dont la propriété a été vérifiée.
- Bloquer localhost, les adresses privées, link-local et les services de métadonnées cloud.
- Revalider chaque destination après résolution DNS et chaque redirection.
- Limiter les fréquences, les délais et les tailles de réponses.
- Journaliser les analyses sans enregistrer de secrets.
- Ne jamais exploiter les systèmes analysés.

Les clés, mots de passe et jetons ne doivent jamais être commités.
