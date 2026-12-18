# 🛰️ OSINTA — Reconnaissance passive de domaine

Web app **100 % côté client** qui effectue une reconnaissance OSINT **passive complète**
à partir d'un simple nom de domaine : **aucune requête n'est envoyée au domaine cible**,
toutes les données proviennent de services tiers publics.

## Fonctionnalités

| Module | Source(s) | Données |
|---|---|---|
| WHOIS / RDAP | [rdap.org](https://rdap.org) | Registrar, dates de création/expiration, statuts EPP, nameservers |
| DNS | Google DNS (DoH) | A, AAAA, MX, NS, TXT, SOA, CAA, DMARC, DKIM (sélecteurs courants) |
| Sous-domaines | [crt.sh](https://crt.sh) (Certificate Transparency), [HackerTarget](https://hackertarget.com), Wayback Machine, [urlscan.io](https://urlscan.io) | Fusion + source(s) et IP(s) vues par sous-domaine |
| Infrastructure | [Shodan InternetDB](https://internetdb.shodan.io), [ipwho.is](https://ipwho.is) | Ports ouverts vus, CVE, tags, org/ASN, pays |
| Historique | Wayback CDX, urlscan.io | URLs archivées, scans connus |
| Sécurité e-mail | Analyse locale des TXT | SPF (strict/softfail/`+all`), DMARC (`p=`), MX, DKIM |
| Score | Calcul local | Surface d'exposition 0–100 avec facteurs détaillés |
| Export | Local | Rapport JSON + Markdown téléchargeables |

## Utilisation

Ouvrez `index.html` dans un navigateur (ou déployez le dossier tel quel), saisissez un
domaine (`exemple.com`) et cliquez sur **Lancer la reconnaissance**.

Certains services n'autorisent pas les appels directs depuis un navigateur (CORS) :
l'app tente l'appel direct puis bascule automatiquement sur des proxys CORS publics.

## Déploiement

Site statique sans build, sans dépendance, sans clé API :

```bash
# Exemple : GitHub Pages
git push origin main
# puis Settings > Pages > Deploy from branch > main > / (root)
```

## Avertissement légal

Cet outil est fourni à des fins **éducatives et d'audit de ses propres actifs**.
La reconnaissance passive n'interagit pas avec la cible, mais l'utilisation des
résultats contre des systèmes sans autorisation est **illégale**. Les quotas et la
disponibilité des sources tierces peuvent limiter les résultats.
