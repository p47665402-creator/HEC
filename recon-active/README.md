# ⚡ RECON-ACTIVE — Reconnaissance active de domaine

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
| Énumération de sous-domaines | Résolution DNS active (DoH) d'une wordlist intégrée (~280 noms) | Sous-domaines résolus, IPs, CNAMEs |
| Détection de ports web | HTTPS : requêtes directes `no-cors` ; HTTP : proxys publics (le HTTPS bloque le contenu mixte) | Ports 80/443/8080/8443/3000/5000… ouverts |
| Sonde HTTP & empreinte | Récupération de la page d'accueil, analyse locale du HTML | Code HTTP(S), titre, redirection, technologies (WordPress, React, Cloudflare…) |
| Fichiers sensibles | Requêtes sur ~32 chemins courants (`.env`, `.git/HEAD`, `phpmyadmin/`, backups…) | Présent / protégé / absent, code, taille |
| Export | Local | Rapports JSON + Markdown |

## Limites du navigateur (assumées)

- Pas de scan TCP complet (SYN/CONNECT) : seuls les ports **web** sont testés — pour
  un scan complet, utilisez `nmap` depuis une machine autorisée.
- Le HTTPS (page) bloque les requêtes vers `http://` : les ports HTTP passent par un proxy.
- Certains proxys publics sont limités en débit/quota.

## Utilisation & déploiement

Ouvrez `index.html` ou le site déployé (`/recon-active/`), cochez l'attestation,
saisissez la cible et lancez le scan. Site statique sans build ni clé API.
