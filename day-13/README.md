# Dockerisation frugale — Application Rover (TypeScript / Express)

Ce dépôt contient la configuration Docker optimisée (`Dockerfile` et `.dockerignore`) permettant d'empaqueter l'application serveur TypeScript/Express dans une image minimale, sécurisée et prête pour un environnement contraint.

## Stratégie d'optimisation

Pour réduire l'empreinte disque et la surface d'attaque tout en préservant la rapidité de build, l'architecture repose sur quatre principes :

1. **Multi-stage build :**
   * **Étape `build` (`node:22-slim`) :** installe l'ensemble des dépendances, compile le code TypeScript vers JavaScript (`dist/`), copie les ressources statiques (`src/public`), puis purge les dépendances de développement (`npm prune --omit=dev`).
   * **Étape `runtime` (`gcr.io/distroless/nodejs22-debian12`) :** ne récupère que les artefacts strictement indispensables à l'exécution (`dist/`, `node_modules/` de production et `package.json`), sans gestionnaire de paquets ni shell.
2. **Optimisation du cache Docker :** copie isolée de `package.json` et `package-lock.json` avant le code source (`src/`, `tsconfig.json`) afin d'éviter la réinstallation des dépendances lors des modifications de code.
3. **Filtrage du contexte (`.dockerignore`) :** exclusion des dossiers locaux volumineux ou sensibles (`node_modules`, `dist`, `.git`, `.env`) lors de l'envoi du contexte au démon Docker.
4. **Sécurité (moindre privilège) :** exécution du processus Node.js via l'utilisateur non-privilégié `nonroot` intégré à l'image Distroless.

## Métriques de l'image finale

Mesures relevées après construction (`docker images`) :

| Métrique | Valeur | Détail |
| :--- | :--- | :--- |
| **Taille compressée (`CONTENT SIZE`)** | **53,3 Mo** | Empreinte réseau / stockage archive |
| **Empreinte disque (`DISK USAGE`)** | **209 Mo** | Image décompressée |

## Utilisation

### Construction de l'image
```bash
docker build -t rover-app:latest .
