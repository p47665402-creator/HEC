# Sécurité

## Phase 1

Aucun scan n’est implémenté. Les services de développement sont liés au loopback et `.env` est exclu de Git.

## Exigences pour les scans

- Analyser uniquement les domaines dont la propriété a été vérifiée.
- Bloquer localhost, les adresses privées, link-local et les services de métadonnées cloud.
- Revalider chaque destination après résolution DNS et chaque redirection.
- Limiter les fréquences, les délais et les tailles de réponses.
- Journaliser les analyses sans enregistrer de secrets.
- Ne jamais exploiter les systèmes analysés.

Les clés, mots de passe et jetons ne doivent jamais être commités.
