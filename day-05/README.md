# 🏆 Défi SQL : Top 3 des meilleurs elfes par atelier

Ce projet présente la résolution d'une requête analytique sur une base de données SQLite (`workshops.db`). L'objectif est d'identifier le **podium (Top 3) des elfes les plus performants au sein de chaque atelier**, en s'appuyant sur leur score cumulé de production et la date de leur dernière activité.

---

## 🎯 Objectifs et règles métier

Pour chaque elfe ayant participé à la production, la requête doit extraire :
* **`elf_name`** : le nom de l'elfe.
* **`workshop`** : l'atelier auquel il est rattaché.
* **`total_score`** : la somme pondérée de ses productions, calculée via $\sum (\text{quantity} \times \text{quality\_score})$.
* **`last_production_date`** : la date de sa production la plus récente (`MAX(produced_at)`).

**Contrainte principale :** Conserver uniquement les **3 meilleurs scores par atelier** (et non les 3 meilleurs scores globaux tous ateliers confondus).

---

## 🧠 Démarche de résolution

Pour répondre à ce besoin sans perdre le détail par atelier, la requête a été découpée en trois étapes logiques grâce aux **Common Table Expressions (CTE)** et aux **fonctions de fenêtrage** :

### 1. Agrégation des performances par elfe (`elves_ranking`)
* Jointure des tables `elves`, `productions` et `production_dates` via des `INNER JOIN`.
* Regroupement par elfe (`GROUP BY e.name, e.workshop, e.id`) afin de calculer le `total_score` et la `last_production_date` de chacun.

### 2. Classement par atelier (`elves_ranking_by_workshop`)
* Un simple `LIMIT 3` couperait le résultat globalement à 3 lignes. Il faut donc numéroter les elfes **indépendamment à l'intérieur de chaque atelier**.
* Utilisation de `ROW_NUMBER() OVER (PARTITION BY workshop ORDER BY total_score DESC)` pour attribuer un rang (`rank_in_workshop`) allant de `1` à $N$ dans chaque groupe d'atelier.

### 3. Filtrage du podium et tri final (`SELECT` principal)
* En SQL, la clause `WHERE` s'exécute avant le calcul des fonctions de fenêtrage. L'encapsulation dans une seconde CTE permet de filtrer proprement les résultats avec `WHERE rank_in_workshop <= 3`.
* Ajout d'un `ORDER BY workshop, total_score DESC` (sans `GROUP BY`, qui fusionnerait les lignes) afin de garantir un affichage ordonné par atelier puis par score décroissant.

---

## 💻 Requête SQL finale

```sql
WITH elves_ranking AS (
    SELECT 
        e.name AS elf_name, 
        e.workshop, 
        SUM(p.quantity * p.quality_score) AS total_score, 
        MAX(pd.produced_at) AS last_production_date
    FROM elves e
    INNER JOIN productions p ON e.id = p.elf_id
    INNER JOIN production_dates pd ON p.id = pd.production_id
    GROUP BY e.name, e.workshop, e.id
),
elves_ranking_by_workshop AS (
    SELECT 
        elf_name, 
        workshop, 
        total_score, 
        last_production_date, 
        ROW_NUMBER() OVER (
            PARTITION BY workshop 
            ORDER BY total_score DESC
        ) AS rank_in_workshop
    FROM elves_ranking
)
SELECT 
    elf_name, 
    workshop, 
    total_score, 
    last_production_date
FROM elves_ranking_by_workshop
WHERE rank_in_workshop <= 3
ORDER BY workshop, total_score DESC;
```

---

## 🚀 Pistes d'évolution et cas limites

* **Gestion des ex æquo :** En cas d'égalité parfaite sur `total_score`, il est possible d'ajouter un second critère de tri dans le `OVER (...)` (par exemple `ORDER BY total_score DESC, last_production_date DESC`) ou d'utiliser `DENSE_RANK()` selon la règle métier souhaitée.
* **Performance :** Sur un volume de données important, l'ajout d'index sur les clés étrangères (`productions.elf_id` et `production_dates.production_id`) accélérera l'exécution des jointures.