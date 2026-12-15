# Day 14 — Refactoring & Optimisation de `Sleigh::isValidCode`

## Contexte

L'objectif de ce challenge était de refactoriser la méthode `Authentication\Sleigh::isValidCode(?string $input): bool` chargée de valider les codes d'authentification du traîneau au format :

```
ELF-LLCC-LLCC-LLCCK

```

* **`ELF-`** : préfixe fixe obligatoire.

* **`LL`** : deux lettres majuscules (`A-Z`).

* **`CC`** : deux chiffres (`0-9`).

* **`K`** : lettre de contrôle (`X` si la somme des 6 chiffres est paire, `Z` si elle est impaire).

## Problèmes identifiés dans le code initial

L'analyse de l'implémentation de départ a mis en évidence plusieurs freins majeurs à la lisibilité et aux performances :

* **Code mort et boucles inutiles :** une boucle `for` pilotée par `NUMBER_OF_VALIDATION = 1` et des vérifications redondantes (`trim()`, `str_contains('-', ...)` en fin de méthode).

* **Allocations répétées de tableaux :** double `explode('-', $input)` identique et triple `str_split($block)` sur chaque sous-chaîne, générant des millions d'allocations mémoire sur un jeu de données volumineux.

* **Validation fragmentée :** vérification caractère par caractère via `ctype_upper`, `ctype_digit` et `ctype_alnum` dans des boucles imbriquées.

## Refactoring effectué

1. **Validation structurelle en une passe :** remplacement des découpages et boucles imbriquées par une expression régulière ancrée :

   ```
   '/^ELF-([A-Z]{2}\d{2}-){2}[A-Z]{2}\d{2}[XZ]$/'
   
   ```

2. **Accès direct par index :** une fois le format garanti (longueur fixe de 19 caractères), les 6 chiffres sont lus et additionnés directement via leurs index (`6`, `7`, `11`, `12`, `16`, `17`) avec un cast explicite `(int)`, et la lettre de contrôle est lue directement à l'index `18`.

3. **Sécurisation par les tests et benchmarks :** mise en place d'une suite de benchmarks avec **PHPBench** (`benchmarks/SleighBench.php`) sur un jeu de 1 000 000 de lignes en parallèle des tests unitaires **Pest**.

## Résultats des benchmarks (PHPBench)

Tests exécutés sur PHP 8.5.13 (`xdebug` désactivé, `opcache` désactivé) sur 5 itérations de 1 000 000 codes :

| Métrique | Avant refactoring | Après refactoring | Gain | 
| ----- | ----- | ----- | ----- | 
| **Temps moyen (`Mo`)** | `1.974s` (±10.67%) | `145.494ms` (±6.02%) | **\~13,5x plus rapide** (-92,6 %) | 
| **Itération la plus rapide** | `1.594s` | `135.859ms` | **\~11,7x plus rapide** | 
| **Itération la plus lente** | `2.130s` | `159.759ms` | **\~13,3x plus rapide** | 
| **Pic mémoire (`mem_peak`)** | `83.24 Mo` | `83.24 Mo` | Identique *(allocation du fichier en `init()`)* | 

## Commandes utiles

```
# Lancer les tests unitaires
composer test

# Lancer les benchmarks de performance
composer bench

```