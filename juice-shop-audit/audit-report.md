# Audit de sécurité — OWASP Juice Shop

**Rapport technique de pentest applicatif**  
**Cible :** instance locale OWASP Juice Shop 20.5.0  
**URL :** `http://127.0.0.1:3000`  
**Source :** `juice-shop/juice-shop`, commit `2ce4a9b3f6eabb27affe2cdb80cee71958142ac2`  
**Date :** 2026-12-19  
**Environnement :** sandbox local, écoute loopback uniquement

> Application intentionnellement vulnérable. Ce rapport documente des exercices de formation et ne doit pas être interprété comme une certification de sécurité de production.

## 1. Résumé exécutif

L’audit a identifié **18 constats** : **4 critiques**, **6 élevés** et **8 moyens**. Les constats dynamiques ont été reproduits contre l’instance locale; les autres sont explicitement marqués comme revue de code ou scan de dépendances.

| Gravité | Nombre |
|---|---:|
| Critique | 4 |
| Élevée | 6 |
| Moyenne | 8 |
| Faible | 0 |
| **Total** | **18** |

Les risques les plus urgents sont la falsification de jetons JWT, l’injection SQL dans la connexion, l’inscription avec rôle administrateur et l’extraction ZIP potentiellement arbitraire.

## 2. Périmètre de l’audit

- Application web et API REST de Juice Shop.
 - Authentification, sessions, JWT et contrôle d’accès.
- Recherche, paniers, utilisateurs, configuration, fichiers, journaux et métriques.
- Analyse du code source et inventaire des dépendances.
- Aucun test contre `juice-shop.herokuapp.com` ou tout autre système externe.

## 3. Méthodologie

1. Reconnaissance HTTP et cartographie des routes.
2. Analyse systématique des catégories OWASP Top 10.
3. Tests manuels ciblés avec `curl` et scripts Python/Node.js locaux.
4. Revue du code source pour les causes racines.
5. Validation des preuves et élimination des faux positifs.
6. Évaluation CVSS v4.0 et plan de remédiation.

OWASP ZAP, Burp Suite, Nmap, Nuclei et SQLMap n’ont pas été nécessaires pour les tests manuels limités et non destructifs. `npm audit` a été utilisé pour l’inventaire des dépendances.

## 4. Environnement technique

- Node.js 22.24.0, npm 10.9.9.
- Express, Sequelize, SQLite, MarsDB et frontend Angular.
- Juice Shop 20.5.0, code source officiel cloné localement.
- Serveur forcé sur `127.0.0.1:3000`; vérification de l’adresse d’écoute dans `/proc/net/tcp`.

## 5. Cartographie de l’application

| Surface | Endpoints principaux | Observations |
|---|---|---|
| Authentification | `/rest/user/login`, `/rest/user/reset-password`, passkeys, 2FA | JWT RS256 et cookie frontend. |
| API générée | `/api/Users`, `/api/Products`, `/api/Cards`, `/api/BasketItems` | Contrôle d’accès hétérogène. |
| REST personnalisé | `/rest/products/search`, `/rest/basket/:id`, `/rest/user/authentication-details` | Requêtes SQL et IDOR confirmés. |
| Fichiers | `/ftp`, `/encryptionkeys`, `/support/logs` | Listings et fichiers accessibles sans authentification. |
| Opérations | `/rest/admin/application-configuration`, `/metrics` | Exposition publique confirmée. |
| Upload / récupération d’URL | `/file-upload`, `/profile/image/url` | Surfaces SSRF/ZIP à corriger par revue de code. |

## 6. Résultats OWASP Top 10

| Catégorie | Constats associés | Résultat |
|---|---|---|
| A01 Broken Access Control | JS-004, JS-005, JS-006, JS-009, JS-013, JS-015, JS-017 | Constats confirmés |
| A02 Cryptographic Failures | JS-001, JS-012, JS-014 | Constats confirmés |
| A03 Injection | JS-002, JS-003 | Constats dynamiques confirmés |
| A04 Insecure Design | JS-005, JS-009, JS-013, JS-016, JS-017 | Constats confirmés |
| A05 Security Misconfiguration | JS-007, JS-008, JS-011 | Constats confirmés |
| A06 Vulnerable and Outdated Components | JS-018 | Scan de dépendances |
| A07 Identification and Authentication Failures | JS-001, JS-010, JS-012, JS-014, JS-015 | Constats confirmés |
| A08 Software and Data Integrity Failures | Aucun constat spécifique supplémentaire confirmé | Non évalué exhaustivement |
| A09 Security Logging and Monitoring Failures | JS-006, JS-007, JS-008, JS-010 | Constats confirmés |
| A10 Mishandling of Exceptional Conditions | JS-011, JS-016 | Constats confirmés |

## 7. Tableau des vulnérabilités

| ID | Nom | Catégorie OWASP | Gravité | CVSS v4.0 | Vérification |
|---|---|---|---|---:|---|
| JS-001 | Clé privée JWT intégrée au code et falsification de jetons | A07: Identification and Authentication Failures / A02: Cryptographic Failures | Critique | 9.3 | Dynamique |
| JS-002 | Injection SQL dans l'authentification | A03: Injection | Critique | 9.3 | Dynamique |
| JS-003 | Injection SQL dans la recherche de produits | A03: Injection | Élevée | 8.7 | Dynamique |
| JS-004 | IDOR sur la consultation des paniers | A01: Broken Access Control | Moyenne | 5.3 | Dynamique |
| JS-005 | BOLA sur les enregistrements utilisateurs et exposition de deluxeToken | A01: Broken Access Control / A04: Insecure Design | Élevée | 7.1 | Dynamique |
| JS-006 | Exposition des métadonnées de tous les utilisateurs | A01: Broken Access Control / A09: Security Logging and Monitoring Failures | Moyenne | 5.3 | Dynamique |
| JS-007 | Exposition non authentifiée de répertoires, clés et journaux | A05: Security Misconfiguration / A09: Security Logging and Monitoring Failures | Élevée | 8.7 | Dynamique |
| JS-008 | Configuration applicative et métriques publiques | A05: Security Misconfiguration / A09: Security Logging and Monitoring Failures | Moyenne | 6.9 | Dynamique |
| JS-009 | Redirection ouverte | A01: Broken Access Control / A04: Insecure Design | Moyenne | 5.3 | Dynamique |
| JS-010 | Absence de limitation de débit sur la connexion | A07: Identification and Authentication Failures / A09: Security Logging and Monitoring Failures | Moyenne | 6.9 | Dynamique |
| JS-011 | Divulgation des erreurs de base de données | A10: Mishandling of Exceptional Conditions / A05: Security Misconfiguration | Moyenne | 6.9 | Dynamique |
| JS-012 | Hachage MD5 des mots de passe et identifiants faibles préchargés | A02: Cryptographic Failures / A07: Identification and Authentication Failures | Élevée | 7.6 | Revue de code |
| JS-013 | Mass assignment permettant l'inscription avec rôle administrateur | A01: Broken Access Control / A04: Insecure Design | Critique | 9.3 | Revue de code |
| JS-014 | Jeton JWT exposé dans localStorage et cookie sans attributs de sécurité | A07: Identification and Authentication Failures / A02: Cryptographic Failures | Moyenne | 5.3 | Revue de code |
| JS-015 | CSRF potentiel sur la modification du profil | A01: Broken Access Control / A07: Identification and Authentication Failures | Moyenne | 5.3 | Revue de code |
| JS-016 | SSRF dans l'import d'image de profil par URL | A10: Mishandling of Exceptional Conditions / A04: Insecure Design | Élevée | 7.2 | Revue de code |
| JS-017 | Écriture de fichiers arbitraire via extraction ZIP | A01: Broken Access Control / A04: Insecure Design | Critique | 9.3 | Revue de code |
| JS-018 | Dépendances de production avec alertes de sécurité | A06: Vulnerable and Outdated Components | Élevée | N/A | Scan de dépendances |

## 8. Fiches techniques détaillées

### JS-001 — Clé privée JWT intégrée au code et falsification de jetons

- **Catégorie OWASP :** A07: Identification and Authentication Failures / A02: Cryptographic Failures
- **Gravité :** Critique
- **Score CVSS v4.0 :** 9.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N`
- **Endpoint / composant :** lib/insecurity.ts; endpoints protégés par JWT
- **Paramètre :** Clé RSA privée et payload du JWT
- **Vérification :** Dynamique

Une clé privée RSA est intégrée en dur dans le code source. Un jeton RS256 falsifié avec cette clé a été accepté par l'API. Une clé HMAC est également intégrée en dur dans le même fichier.

**Conditions d’exploitation :** Connaissance du code source ou de la clé intégrée; aucune authentification valide n'est nécessaire pour produire un jeton accepté.

**Impacts :** confidentialité=high, intégrité=high, disponibilité=high.

**Preuve :** Le test local a produit un jeton administrateur falsifié: GET /api/Users a retourné 24 utilisateurs et GET /api/Cards a retourné 2 cartes pour UserId=1. Clé et jeton expurgés des preuves.

**Recommandation :** Retirer toute clé privée du code et des images. Générer une paire de clés par déploiement, stocker la clé privée dans un gestionnaire de secrets avec rotation, et vérifier les algorithmes autorisés.

**Source :** `lib/insecurity.ts:20-21, lib/insecurity.ts:41-54`

### JS-002 — Injection SQL dans l'authentification

- **Catégorie OWASP :** A03: Injection
- **Gravité :** Critique
- **Score CVSS v4.0 :** 9.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N`
- **Endpoint / composant :** POST /rest/user/login
- **Paramètre :** email
- **Vérification :** Dynamique

L'email est interpolé directement dans une requête SQLite. Un payload booléen a contourne le mot de passe et retourne un jeton administrateur.

**Conditions d’exploitation :** Endpoint accessible sans authentification.

**Impacts :** confidentialité=high, intégrité=high, disponibilité=high.

**Preuve :** POST avec email=' OR 1=1-- et mot de passe invalide: HTTP 200, umail=admin@juice-sh.op. Réponse normale avec compte inconnu: HTTP 401.

**Recommandation :** Utiliser des requêtes paramétrées Sequelize avec paramètres liés ou bind, valider le format de l'email et ne jamais concaténer les entrées dans le SQL.

**Source :** `routes/login.ts:32-35`

### JS-003 — Injection SQL dans la recherche de produits

- **Catégorie OWASP :** A03: Injection
- **Gravité :** Élevée
- **Score CVSS v4.0 :** 8.7
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** GET /rest/products/search
- **Paramètre :** q
- **Vérification :** Dynamique

Le paramètre q est interpolé dans deux clauses LIKE sans paramétrage. Un test booléen a retourné 56 produits avec une condition vraie et 0 avec une condition fausse.

**Conditions d’exploitation :** Endpoint public; payload de moins de 200 caractères.

**Impacts :** confidentialité=high, intégrité=low, disponibilité=low.

**Preuve :** zzzz' OR 1=1)) -- -> 56 produits; zzzz' OR 1=2)) -- -> 0 produit. Des erreurs SQLITE_ERROR ont également été observées avec des charges utiles mal formées.

**Recommandation :** Paramétrer la recherche avec des paramètres liés, utiliser des requêtes ORM sûres et limiter les erreurs renvoyées au client.

**Source :** `routes/search.ts:19-24`

### JS-004 — IDOR sur la consultation des paniers

- **Catégorie OWASP :** A01: Broken Access Control
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 5.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** GET /rest/basket/:id
- **Paramètre :** id
- **Vérification :** Dynamique

L'authentification est vérifiée, mais l’objet du panier n'est pas contrôlée. Un client peut lire le panier d'un autre utilisateur.

**Conditions d’exploitation :** Posséder un jeton client valide et connaître ou énumérer un identifiant de panier.

**Impacts :** confidentialité=medium, intégrité=low, disponibilité=low.

**Preuve :** Jeton de jim (UserId=2): GET /rest/basket/1 a retourné HTTP 200 avec UserId=1 et 3 produits.

**Recommandation :** Vérifier que le panier demandé appartient à l'utilisateur du jeton avant toute lecture ou modification; retourner 403/404 en cas de non-correspondance.

**Source :** `routes/basket.ts:15-24; server.ts:386,429-430`

### JS-005 — BOLA sur les enregistrements utilisateurs et exposition de deluxeToken

- **Catégorie OWASP :** A01: Broken Access Control / A04: Insecure Design
- **Gravité :** Élevée
- **Score CVSS v4.0 :** 7.1
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** GET /api/Users and GET /api/Users/:id
- **Paramètre :** id
- **Vérification :** Dynamique

Tout utilisateur authentifié peut lire les enregistrements d'autres utilisateurs. Les réponses incluent des champs sensibles comme deluxeToken et des informations personnelles.

**Conditions d’exploitation :** Jeton client valide; identifiant utilisateur connu ou énumérable.

**Impacts :** confidentialité=high, intégrité=low, disponibilité=low.

**Preuve :** Avec le jeton de jim: GET /api/Users a retourné 24 enregistrements et GET /api/Users/1 a retourné HTTP 200 avec deluxeToken présent.

**Recommandation :** Appliquer une autorisation par objet et par champ, exclure les jetons et secrets des réponses, et restreindre ces API aux rôles administrateurs.

**Source :** `server.ts:393-397,520-544`

### JS-006 — Exposition des métadonnées de tous les utilisateurs

- **Catégorie OWASP :** A01: Broken Access Control / A09: Security Logging and Monitoring Failures
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 5.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** GET /rest/user/authentication-details
- **Paramètre :** Aucun
- **Vérification :** Dynamique

Lendpoint retourne la liste complète des utilisateurs à tout client authentifié, avec emails, rôles, adresses IP de connexion et masques de secrets.

**Conditions d’exploitation :** Jeton de n'importe quel utilisateur valide.

**Impacts :** confidentialité=medium, intégrité=low, disponibilité=low.

**Preuve :** Avec un jeton client: HTTP 200 et 24 enregistrements utilisateurs.

**Recommandation :** Restreindre l’endpoint aux administrateurs et ne retourner que les informations strictement nécessaires.

**Source :** `routes/authenticatedUsers.ts:10-31; server.ts:428,638`

### JS-007 — Exposition non authentifiée de répertoires, clés et journaux

- **Catégorie OWASP :** A05: Security Misconfiguration / A09: Security Logging and Monitoring Failures
- **Gravité :** Élevée
- **Score CVSS v4.0 :** 8.7
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** /ftp/, /encryptionkeys/, /support/logs/ et fichiers sélectionnés
- **Paramètre :** Chemin de fichier
- **Vérification :** Dynamique

Les listings de répertoires et plusieurs fichiers sensibles sont accessibles sans authentification, dont une clé premium, des documents et des journaux d'accès.

**Conditions d’exploitation :** Accès réseau à l'instance.

**Impacts :** confidentialité=high, intégrité=low, disponibilité=low.

**Preuve :** HTTP 200 pour les trois listings; HTTP 200 pour /encryptionkeys/premium.key, /ftp/acquisitions.md, /support/logs/audit.json et le journal d'accès. Contenu non reproduit dans les preuves.

**Recommandation :** Ne pas servir ces répertoires via le serveur web. Placer les secrets et journaux hors du racine public, exiger une authentification et appliquer une autorisation par fichier.

**Source :** `server.ts:290-306; routes/keyServer.ts; routes/logfileServer.ts`

### JS-008 — Configuration applicative et métriques publiques

- **Catégorie OWASP :** A05: Security Misconfiguration / A09: Security Logging and Monitoring Failures
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 6.9
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** GET /rest/admin/application-configuration and GET /metrics
- **Paramètre :** Aucun
- **Vérification :** Dynamique

La configuration complète et les métriques Prometheus sont accessibles sans authentification, exposant des informations sur la version, les utilisateurs, les commandes et le fonctionnement interne.

**Conditions d’exploitation :** Accès réseau à l'instance.

**Impacts :** confidentialité=medium, intégrité=low, disponibilité=low.

**Preuve :** HTTP 200 pour la configuration (36154 octets) et /metrics (25670 octets) sans jeton.

**Recommandation :** Protéger ces endpoints par authentification et réseau interne, ou les désactiver en production. Filtrer les métriques publiques.

**Source :** `routes/appConfiguration.ts:10-15; server.ts:643-644,713-714`

### JS-009 — Redirection ouverte

- **Catégorie OWASP :** A01: Broken Access Control / A04: Insecure Design
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 5.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:P/VC:N/VI:L/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** GET /redirect
- **Paramètre :** to
- **Vérification :** Dynamique

La liste d'autorisation utilise une recherche de sous-chaîne avec includes. Une URL externe contenant une URL autorisée dans son chemin est acceptée.

**Conditions d’exploitation :** L'utilisateur suit un lien vers /redirect avec une URL malveillante.

**Impacts :** confidentialité=low, intégrité=medium, disponibilité=low.

**Preuve :** HTTP 302 vers https://example.com/https://github.com/juice-shop/juice-shop sans suivre la redirection.

**Recommandation :** Comparer le schéma, l'hôte et le port avec une liste d'autorisation exacte; rejeter les URLs avec utilisateurs, fragments ou chemins suspects.

**Source :** `routes/redirect.ts:12-22; lib/insecurity.ts:122-138`

### JS-010 — Absence de limitation de débit sur la connexion

- **Catégorie OWASP :** A07: Identification and Authentication Failures / A09: Security Logging and Monitoring Failures
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 6.9
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:N/VI:L/VA:L/SC:N/SI:N/SA:N`
- **Endpoint / composant :** POST /rest/user/login
- **Paramètre :** email, password
- **Vérification :** Dynamique

La limitation de débit est configurée uniquement pour /rest/user/reset-password. Six échecs de connexion consécutifs n'ont produit aucun HTTP 429.

**Conditions d’exploitation :** Requêtes répétées vers l’endpoint de connexion.

**Impacts :** confidentialité=medium, intégrité=medium, disponibilité=medium.

**Preuve :** Six réponses 401 consécutives, aucun 429. Le code ne configure pas de limitation de débit sur /rest/user/login.

**Recommandation :** Appliquer un limitation de débit par compte et par IP, avec backoff et alertes, sans bloquer les utilisateurs légitimes de manière permanente.

**Source :** `server.ts:373-381,633`

### JS-011 — Divulgation des erreurs de base de données

- **Catégorie OWASP :** A10: Mishandling of Exceptional Conditions / A05: Security Misconfiguration
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 6.9
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** GET /rest/products/search and POST /rest/user/login
- **Paramètre :** q, corps JSON
- **Vérification :** Dynamique

Les erreurs SQL et les erreurs de parse JSON sont renvoyées dans des pages HTML détaillées au client.

**Conditions d’exploitation :** Envoyer une entrée mal formée ou un payload SQL invalide.

**Impacts :** confidentialité=medium, intégrité=low, disponibilité=low.

**Preuve :** Des réponses HTTP 500 avec SQLITE_ERROR et SyntaxError ont été observées.

**Recommandation :** Journaliser les détails côté serveur et renvoyer un message générique avec un identifiant de corrélation.

**Source :** `server.ts:718-720; routes/search.ts:23-53`

### JS-012 — Hachage MD5 des mots de passe et identifiants faibles préchargés

- **Catégorie OWASP :** A02: Cryptographic Failures / A07: Identification and Authentication Failures
- **Gravité :** Élevée
- **Score CVSS v4.0 :** 7.6
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** Modèle User et données statiques
- **Paramètre :** password
- **Vérification :** Revue de code

Le setter du modèle User utilise MD5 sans sel ni travail de calcul. Des comptes de test avec mots de passe faibles sont également préchargés.

**Conditions d’exploitation :** Accès à la base ou à une sauvegarde; les identifiants préchargés sont connus dans le dépôt.

**Impacts :** confidentialité=high, intégrité=high, disponibilité=low.

**Preuve :** Confirmation par code source: security.hash utilise createHash('md5') et le setter appelle cette fonction. Aucun test de cassage de mot de passe n'a été effectué.

**Recommandation :** Utiliser Argon2id ou bcrypt avec sel unique et coût adapté, forcer la rotation des identifiants et supprimer les comptes par défaut en production.

**Source :** `lib/insecurity.ts:41; models/user.ts:70-74; data/static/users.yml`

### JS-013 — Mass assignment permettant l'inscription avec rôle administrateur

- **Catégorie OWASP :** A01: Broken Access Control / A04: Insecure Design
- **Gravité :** Critique
- **Score CVSS v4.0 :** 9.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N`
- **Endpoint / composant :** POST /api/Users
- **Paramètre :** role
- **Vérification :** Revue de code

L'API générée pour User n'exclut que password et totpSecret. Le champ role, qui accepte admin, est donc susceptible d'être fourni lors de l'inscription.

**Conditions d’exploitation :** Accès à l’endpoint d'inscription; test dynamique de création non exécuté pour éviter de persister un compte administrateur.

**Impacts :** confidentialité=high, intégrité=high, disponibilité=high.

**Preuve :** Confirmation par code source: la ressource User n'exclut pas role et le modèle accepte les valeurs customer, deluxe, accounting et admin.

**Recommandation :** Utiliser une liste blanche stricte des champs inscriptibles, forcer role=customer côté serveur et interdire toute modification du rôle via l'API publique.

**Source :** `server.ts:518-555; models/user.ts:76-80; routes/verify.ts:52-56`

### JS-014 — Jeton JWT exposé dans localStorage et cookie sans attributs de sécurité

- **Catégorie OWASP :** A07: Identification and Authentication Failures / A02: Cryptographic Failures
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 5.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:P/VC:L/VI:L/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** Frontend de connexion
- **Paramètre :** token
- **Vérification :** Revue de code

Le frontend stocke le JWT dans localStorage et dans un cookie créé sans options Secure, HttpOnly ou SameSite. Cela facilite son vol par XSS ou son envoi dans un contexte cross-site.

**Conditions d’exploitation :** Exécution d'un script dans l'origine ou requête cross-site depuis un navigateur.

**Impacts :** confidentialité=medium, intégrité=medium, disponibilité=low.

**Preuve :** Confirmation par code source: localStorage.setItem('token', ...) et cookieService.put('token', ..., { expires }) sans attributs de sécurité.

**Recommandation :** Préférer un cookie HttpOnly, Secure et SameSite=strict avec rotation des jetons; éviter localStorage pour les jetons sensibles.

**Source :** `frontend/src/app/login/login.component.ts:149-154`

### JS-015 — CSRF potentiel sur la modification du profil

- **Catégorie OWASP :** A01: Broken Access Control / A07: Identification and Authentication Failures
- **Gravité :** Moyenne
- **Score CVSS v4.0 :** 5.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:P/VC:L/VI:L/VA:N/SC:N/SI:N/SA:N`
- **Endpoint / composant :** POST /profile
- **Paramètre :** username
- **Vérification :** Revue de code

La route utilise le cookie de session et ne met pas en œuvre de jeton CSRF. Le contrôle d'origine est utilisé pour un challenge mais pas comme protection systématique.

**Conditions d’exploitation :** Victime authentifiée visitant une page malveillante; test dynamique non exécuté pour éviter de modifier le profil.

**Impacts :** confidentialité=low, intégrité=medium, disponibilité=low.

**Preuve :** Confirmation par code source: updateUserProfile lit req.cookies.token et met à jour username sans validation CSRF.

**Recommandation :** Implémenter une protection CSRF synchronizer token ou SameSite=strict, et valider l'origine pour toutes les requêtes modifiantes.

**Source :** `routes/updateUserProfile.ts:15-43; server.ts:703-705`

### JS-016 — SSRF dans l'import d'image de profil par URL

- **Catégorie OWASP :** A10: Mishandling of Exceptional Conditions / A04: Insecure Design
- **Gravité :** Élevée
- **Score CVSS v4.0 :** 7.2
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:L/VA:L/SC:N/SI:N/SA:N`
- **Endpoint / composant :** POST /profile/image/url
- **Paramètre :** imageUrl
- **Vérification :** Revue de code

Le serveur appelle fetch(imageUrl) sans liste d'autorisation ni blocage des adresses internes. Le code source documente explicitement une surface SSRF.

**Conditions d’exploitation :** Utilisateur authentifié; test dynamique non exécuté car il modifierait le profil eteffectuerait une requête sortante.

**Impacts :** confidentialité=high, intégrité=low, disponibilité=low.

**Preuve :** Confirmation par code source: fetch(url) avec url contrôlée par req.body.imageUrl.

**Recommandation :** Autoriser uniquement des domaines attendus, résoudre et bloquer les adresses privées/loopback, limiter les redirections et le temps de réponse.

**Source :** `routes/profileImageUrlUpload.ts:20-37`

### JS-017 — Écriture de fichiers arbitraire via extraction ZIP

- **Catégorie OWASP :** A01: Broken Access Control / A04: Insecure Design
- **Gravité :** Critique
- **Score CVSS v4.0 :** 9.3
- **Vecteur :** `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N`
- **Endpoint / composant :** POST /file-upload
- **Paramètre :** file
- **Vérification :** Revue de code

L'extraction ZIP utilise le nom d'entrée dans un chemin de destination sans normalisation ni vérification que le fichier reste dans le répertoire de destination.

**Conditions d’exploitation :** Téléversement d'une archive ZIP; test dynamique non exécuté pour éviter toute écriture hors de la zone de test.

**Impacts :** confidentialité=high, intégrité=high, disponibilité=high.

**Preuve :** Confirmation par code source: path.resolve('uploads/complaints/' + fileName) puis createWriteStream avec le même nom non validé.

**Recommandation :** Rejeter les chemins absolus et les segments .., normaliser les noms, extraire dans un répertoire dédié et vérifier le chemin réel avant chaque écriture.

**Source :** `routes/fileUpload.ts:27-35`

### JS-018 — Dépendances de production avec alertes de sécurité

- **Catégorie OWASP :** A06: Vulnerable and Outdated Components
- **Gravité :** Élevée
- **Score CVSS v4.0 :** N/A
- **Vecteur :** `N/A`
- **Endpoint / composant :** Dépendances npm racine et frontend
- **Paramètre :** Versions installées
- **Vérification :** Scan de dépendances

npm audit signale 52 alertes dans les dépendances de production racine et 22 dans le frontend. Les alertes incluent jsonwebtoken, express-jwt, jws, sanitize-html, marsdb, pdfkit, handlebars et vite.

**Conditions d’exploitation :** Exploitabilité dépend du chemin d'utilisation de chaque dépendance; le scan ne prouve pas à lui seul une exploitation.

**Impacts :** confidentialité=high, intégrité=high, disponibilité=high.

**Preuve :** npm audit --omit=dev --json: racine total=52 (9 critiques, 23 hautes), frontend total=22 (1 critique, 2 hautes). Résultats bruts conservés dans evidence/.

**Recommandation :** Mettre à jour les dépendances directes et transitives, produire un SBOM, traiter les alertes sans correctif et valider les migrations majeures dans un environnement de test.

**Source :** `package.json; frontend/package.json; evidence/npm-audit-root-production.json; evidence/npm-audit-frontend-production.json`

## 9. Preuves et expurgation

Les preuves sont dans `evidence/`. Les jetons, clés privées, empreintes de mots de passe, numéros de carte et contenus de journaux sensibles n’y sont pas reproduits. `dynamic-results.json` contient les résultats expurgés.

## 10. Évaluation des risques

- Critique : 4 constats.
- Élevée : 6 constats.
- Moyenne : 8 constats.
- Les scores CVSS v4.0 ont été calculés avec un implémentation local; les alertes de dépendances n’ont pas de score unique.

## 11. Recommandations et plan de remédiation

Voir `remediation-plan.md` pour le détail P0/P1/P2/P3, les composants, la difficulté, les critères de validation et les tests de non-régression.

## 12. Conclusion

L’instance locale présente des faiblesses critiques attendues dans une application de formation. Une remédiation doit prioritairement traiter l’authentification, les injections SQL, les rôles et l’extraction de fichiers avant toute réutilisation hors laboratoire.

## 13. Annexes techniques

### Résultats négatifs

- Les charges utiles de traversée de chemin testés sur `/ftp`, `/encryptionkeys` et `/support/logs` ont retourné HTTP 403.
- `/api/Users` et `/rest/user/authentication-details` sans jeton ont retourné HTTP 401; le problème concerne l’autorisation après authentification.
- `Access-Control-Allow-Origin: *` a été observé, mais aucun exploitation cross-origin avec identifiants n’a été confirmée.
- `Content-Security-Policy` et `Strict-Transport-Security` sont absents; il s’agit de durcissements à traiter, pas d’un exploit autonome démontré.

### Limitations

- Aucun test destructif ou persistant sur les uploads, le SSRF, la modification de profil ou la création de comptes.
- Les fonctionnalités Web3 et LLM dépendantes de services externes n’ont pas été testées.
- Les alertes `npm audit` doivent être validées selon le chemin d’exécution et les correctifs disponibles.

### Commandes principales

```bash
curl -sS -D - http://127.0.0.1:3000/
npm audit --omit=dev --json
cd frontend && npm audit --omit=dev --json
```
