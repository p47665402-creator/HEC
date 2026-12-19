# HEC

Site statique de l’Université HEC-Tchad et outils de reconnaissance de domaine.

## Contenu

- **Site vitrine** : page d’accueil de l’Université HEC-Tchad, servie depuis la racine du site.
- [OSINTA](osinta/) : reconnaissance passive de domaine à partir de sources tierces publiques.
- [RECON-ACTIVE](recon-active/) : reconnaissance active de domaine, à utiliser uniquement sur des systèmes autorisés.

Les applications OSINTA et RECON-ACTIVE sont des sites statiques sans build, sans dépendance et sans clé API. Leurs fonctionnalités et leurs limites sont détaillées dans leurs README respectifs.

## Déploiement

Chaque push sur `main` déclenche le workflow [Déployer sur GitHub Pages](.github/workflows/deploy-pages.yml), qui publie le contenu de la racine.

## Cadre légal

Les outils de reconnaissance ne doivent être utilisés que sur des systèmes dont vous êtes propriétaire ou pour lesquels vous disposez d’une autorisation explicite. Une utilisation non autorisée peut être illégale.
