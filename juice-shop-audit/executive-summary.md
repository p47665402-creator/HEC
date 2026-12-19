# Résumé exécutif

**Cible :** OWASP Juice Shop 20.5.0, instance locale en loopback  
**Date :** 2026-12-19  
**Contexte :** application intentionnellement vulnérable pour la formation et les tests de sécurité.

## Résultat global

L’audit a confirmé 18 constats : 4 critiques, 6 élevés et 8 moyens. Onze constats ont été reproduits dynamiquement contre l’instance locale, six sont confirmés par revue de code source et un résulte d’un scan de dépendances.

| Gravité | Nombre |
|---|---:|
| Critique | 4 |
| Élevée | 6 |
| Moyenne | 8 |
| Faible | 0 |
| **Total** | **18** |

## Risques principaux

- Contournement d’authentification par injection SQL et falsification de jetons JWT.
- Possibilité d’inscription avec rôle administrateur par mass assignment.
- Exposition de données utilisateurs, de paniers, de configuration, de journaux et de fichiers sensibles.
- Risques d’écriture de fichiers arbitraire via ZIP et de SSRF dans des fonctionnalités documentées par le code.
- Inventaire important de dépendances de production avec alertes de sécurité.

## Actions immédiates

1. **P0 :** supprimer les clés du code, paramétrer les requêtes SQL, restreindre les rôles à l’inscription et sécuriser l’extraction ZIP.
2. **P1 :** corriger les injections de recherche, les contrôles d’accès objet, l’exposition des fichiers et les dépendances vulnérables.
3. **P2 :** renforcer la gestion des sessions, la limitation de débit, les redirections et les messages d’erreur.

## Limites

Les tests ont été conduits uniquement sur `127.0.0.1`. Aucun système externe, utilisateur réel ou infrastructure tierce n’a été testé. Aucune suppression, aucun téléversement malveillant et aucune création persistante de compte n’ont été effectués. Les constats de revue de code non exécutés dynamiquement sont clairement identifiés dans `findings.json`.
