# Jour 19 — Une ligne du temps corrompue

## Contexte
Depuis l'apparition de l'Upside Down, les systèmes de Noël fonctionnent encore, mais leur histoire est devenue floue. Les créatures exploitent les changements non documentés et les transitions mal comprises.

L'objectif de ce challenge est de reconstruire une **timeline fiable et explicite** du système à partir de l'historique Git afin de produire un artefact unique : [`CHANGELOG.md`](./CHANGELOG.md).

## Objectifs
- Reconstruire l'historique complet des mutations dans l'**ordre chronologique réel** (et non par date, certaines dates bouclant en décembre).
- Structurer les changements selon la convention **Conventional Commits** (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`).
- Identifier les **modules impactés** grâce aux scopes (`factory`, `inventory`, `sleigh`, `business`) pour repérer plus facilement les zones instables.
- Regrouper les commits autour des versions existantes (`v0.1.0`, `v0.2.0`, puis `0.3.0` pour les commits suivants jusqu'à `HEAD`).

## Structure du dépôt
- `origin.txt` : commit initial du système (`#000`)
- `src/factory.ts` : fabrication des cadeaux
- `src/inventory.ts` : gestion de l'inventaire
- `src/sleigh.ts` : chargement et traîneau
- `src/business.ts` : logique métier et orchestration
- `CHANGELOG.md` : timeline reconstruite du système

## Méthodologie
1. **Inspection du dépôt Git**
   ```bash
   git branch -a
   git tag -l --sort=creatordate
   git log --all --graph --oneline --decorate
   git log --reverse --date=short --stat
   ```
   > **Remarque :** Le dépôt ne contient qu'une seule branche (`master`) et deux tags : `v0.1.0` (`#140`) et `v0.2.0` (`#180`). La chronologie réelle suit le graphe Git de `#000` à `#211`.

2. **Génération du `CHANGELOG.md`**
   Un script Python, généré par IA, extrait les commits dans l'ordre chronologique via `git log --reverse --name-only`, associe chaque commit à son module (scope), et classe les entrées par version et par type (`Features`, `Fixes`, `Refactor`, `Tests`, `Docs`, `Chore`).

   ```bash
   python3 generate_changelog.py
   ```