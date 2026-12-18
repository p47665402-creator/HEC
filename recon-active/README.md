# ⚡ RECON-ACTIVE — Reconnaissance active de domaine (édition max)

Web app **100 % côté client** de reconnaissance **active** : elle envoie des requêtes
**directement à la cible** (ou via des proxys publics quand le navigateur ne le permet pas).
Complète [OSINTA](../osinta/) (reconnaissance passive).

## ⚠️ Légal

Scanner un système sans autorisation est **illégal**. L'app exige de cocher une
attestation : *être propriétaire de la cible ou détenir une autorisation explicite*.
Les requêtes apparaissent dans les journaux de la cible.

## Modules

| Module | Technique | Sortie |
|---|---|---|
| Énumération de sous-domaines | Résolution DNS active (DoH) d'une wordlist de ~380 noms + wordlist personnalisée | Sous-domaines, IPs, CNAMEs |
| Détection de wildcard | Résolution de 2 labels aléatoires | Filtre les faux positifs de l'énumération |
| Takeover de sous-domaines | CNAME vers un service tiers (30 signatures : GitHub Pages, S3, Heroku, Azure, Vercel…) sans résolution finale | Candidats au détournement |
| DNS inverse (PTR) | Requêtes PTR `in-addr.arpa` via DoH sur les IPs résolues | Noms inverses |
| Détection de ports web | HTTPS : requêtes directes `no-cors` ; HTTP : proxys publics (22 ports web courants avec service attendu) | Ports ouverts/fermés |
| Sonde HTTP & empreinte | Récupération de la page d'accueil, analyse locale du HTML | Codes HTTP(S), titre, redirection, ~30 technologies, formulaires |
| En-têtes de sécurité | api.hackertarget.com/httpheaders via proxy | 6 en-têtes (HSTS, CSP…), bannières serveur, flags cookies |
| Politique CORS | Lecture cross-origin directe de 3 endpoints | Endpoints lisibles par n'importe quel site |
| Fichiers sensibles | ~60 chemins (`.env`, `.git`, `phpmyadmin/`, backups, actuator, pprof…) + détection de listing de répertoire | Présent / protégé / absent + parsing robots.txt, sitemap.xml, security.txt |
| Intel page d'accueil | Regex sur le HTML | E-mails, domaines externes, actions de formulaires, commentaires HTML |
| Score d'exposition | Calcul local pondéré | 0–100 avec facteurs détaillés |
| Export | Local | Rapports JSON + Markdown |
| UI | — | Barre de progression, bouton ⏹ Arrêter, journal horodaté |

## Limites du navigateur (assumées)

- Pas de scan TCP complet (SYN/CONNECT) : seuls les ports **web** sont testés — pour
  un scan complet, utilisez `nmap` depuis une machine autorisée.
- Le HTTPS (page) bloque les requêtes vers `http://` : les ports HTTP passent par un proxy.
- Les proxys publics (allorigins, HackerTarget) ont des quotas ; les modules
  correspondants se désactivent proprement quand ils sont épuisés.

## Utilisation & déploiement

Ouvrez `index.html` ou le site déployé (`/recon-active/`), cochez l'attestation,
saisissez la cible (+ wordlist personnalisée optionnelle) et lancez le scan.
Site statique sans build ni clé API.
