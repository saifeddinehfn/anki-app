# Learn French

Une application personnelle de français, conçue pour l’iPhone : comprendre, imiter, retrouver les expressions et parler avec ses propres mots.

**Application Cloudflare existante :** https://saif-flash-cards.saifedhfn1999.workers.dev/

## Ce que contient la version 2

- Une interface française avec aide en arabe facultative, polices locales Manrope et IBM Plex Sans Arabic, couleurs bleu/blanc/rouge et nouvelle identité visuelle.
- Un parcours de 400 jours, configuré initialement sur A2 avec 40 jours de consolidation A1–A2, 60 minutes par jour en semaine et 180 minutes par jour le samedi et le dimanche. Le niveau reste un réglage de travail, jamais une certification automatique.
- 25 mini-leçons bilingues originales, 24 exercices de bases, écoute segmentée, shadowing, enregistrement local, récupération active, récit écrit et journal.
- Une bibliothèque de 10 000 phrases françaises distinctes : recherche, niveaux estimés, thèmes, source et auteur, traductions arabes lorsqu’elles existent, et quelques enregistrements humains avec licence explicite.
- Des cartes personnelles avec modification, pause, suppression et annulation, répétition espacée inspirée de SM-2, et sauvegardes JSON compatibles avec l’ancienne application.
- Un passage vers ChatGPT par consigne préparée et import de séance JSON. Un coach OpenAI intégré est également implémenté, mais n’est disponible que lorsque ses secrets et sa protection côté serveur sont configurés.
- Une feuille de route quotidienne de 400 jours, une checklist, un minuteur par technique et des statistiques fondées sur les sessions enregistrées.
- Des ressources TV5MONDE, RFI, Anki et Conseil de l'Europe, avec des consignes pratiques et des points de grammaire.
- La bascule français/arabe dans la navigation et le programme de travail.
- Une installation sur l’écran d’accueil de l’iPhone. Les ressources publiques déjà consultées sont mises en cache ; le coach et les audios distants demandent une connexion.

Le nombre de jours, de cartes ou d’heures ne prouve pas un niveau C1. Les phrases ne constituent pas un classement scientifiquement vérifié des « 10 000 phrases les plus fréquentes ». Les niveaux du corpus sont indicatifs ; voir les documents ci-dessous.

## Développement

Node.js récent et npm :

```sh
npm ci
npm run dev
npm test
npm run build
```

Next.js exporte l’application statique dans `out/`. Le Worker de `worker/index.mjs` sert les routes `/api/coach/*` et délègue les autres requêtes à la liaison `ASSETS`. `wrangler.jsonc` conserve le nom `saif-flash-cards`.

Le dépôt est déjà lié à Cloudflare. La commande de construction est `npm run build` ; le déploiement utilise `npx wrangler deploy`. Une branche de travail permet de vérifier la version avant fusion dans `main`.

## Données et compatibilité

Les progrès restent dans le navigateur de l’utilisateur sous `learn-french-v2`. L’ancienne valeur `saif-flash-cards-v1` est lue pour migration et n’est jamais supprimée. Les données ne sont pas synchronisées automatiquement entre appareils.

Réglages → Exporter crée une sauvegarde complète des cartes, préférences, activités et récits. Importer ajoute les cartes sans doublons par défaut. Une restauration complète exige un choix explicite et conserve la version précédente avant remplacement.

Les enregistrements restent en mémoire locale : téléchargez-les pour les conserver. Les brouillons écrits sont sauvegardés localement par séance. Aucune prise de son n’est envoyée au coach automatiquement.

## Activer le coach intégré

La préparation de consignes et le passage manuel à ChatGPT fonctionnent sans configuration API.

Pour activer les réponses dans l’application, un administrateur configure dans **Cloudflare → saif-flash-cards → Settings → Variables and Secrets** :

- `OPENAI_API_KEY` : une clé de projet OpenAI privée.
- `COACH_ACCESS_TOKEN` : un code privé aléatoire de 24 à 512 caractères, distinct de la clé OpenAI.
- `OPENAI_MODEL` : modèle configurable, valeur initiale `gpt-6.2-sol`.

Ne placez jamais la clé OpenAI dans le code client, un fichier public, une consigne ChatGPT ou une capture d’écran. Le code d’accès du coach est saisi dans le panneau du coach et conservé seulement pour l’onglet. Le backend nécessite les deux secrets et la liaison Durable Object `COACH_LIMITS` avant d’annoncer sa disponibilité.

Le Worker valide l’origine et le code privé, limite le corps à 16 Kio et la réponse à 5 000 tokens, interrompt après 45 secondes et applique une limite atomique de 3 demandes par minute / 20 par jour à Casablanca. Il utilise `store:false` et valide les réponses structurées avant leur import. Les coûts API dépendent de la configuration du compte et du modèle choisi ; aucun appel payant n’est nécessaire pour utiliser les séances embarquées.

## Contenu, méthode et validation

- [Méthode et références](docs/learning-method.md)
- [Données, migrations et répétition espacée](docs/core-data.md)
- [Sélection et limites du corpus](docs/corpus.md)
- [Attribution du corpus](public/data/ATTRIBUTION.md)
- [Sources reproductibles](docs/corpus-sources.json)

Le script `scripts/build-corpus.py` permet de reconstruire les fichiers du corpus depuis les sources documentées. Les tests vérifient notamment les 10 000 identités distinctes, les attributions, les empreintes des fichiers, les migrations, les révisions, les statistiques et la protection du coach.

Le logo a été créé pour cette application, à partir de la direction visuelle fournie par l’utilisateur. Les licences des polices sont conservées dans `app/fonts/`.
