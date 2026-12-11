# Analyse de logs et investigation Unix — `surveillance.log`

Ce dépôt présente la méthodologie et les pipelines de commandes Unix standards (`grep`, `cut`, `sort`, `uniq`, `head`, `tail`) utilisés pour analyser le fichier `surveillance.log` et détecter les anomalies d'ouverture de portails.

## Structure des données

Le fichier `surveillance.log` est composé de trois colonnes séparées par un espace :
1. **Horodatage** au format ISO 8601 (`AAAA-MM-JJTHH:MM:SSZ`) — *les entrées ne sont pas triées chronologiquement dans le fichier brut.*
2. **Nom de la zone** surveillée.
3. **Statut** de la zone (`STABLE`, `ACTIF`, `DANGER`).

---

## Méthodologie et commandes d'analyse

### 1. Identifier les ouvertures de portail
Filtrer uniquement les lignes se terminant par le statut critique `DANGER` :

```bash
grep ' DANGER$' surveillance.log
```

### 2. Localiser les zones impactées
Extraire le nom de la zone (colonne 2) sur les alertes `DANGER` et éliminer les doublons :

```bash
grep ' DANGER$' surveillance.log | cut -d' ' -f2 | sort -u
```

### 3. Quantifier les incidents et leur répartition

* **Nombre total d'ouvertures de portail :**
  ```bash
  grep -c ' DANGER$' surveillance.log
  ```

* **Répartition par zone (classée de la plus touchée à la moins touchée) :**
  ```bash
  grep ' DANGER$' surveillance.log | cut -d' ' -f2 | sort | uniq -c | sort -nr
  ```

### 4. Analyse temporelle et instabilité des zones

* **Première et dernière apparition chronologique d'un portail :**
  Le fichier brut n'étant pas ordonné dans le temps, un tri global est nécessaire avant d'extraire les bornes :
  ```bash
  # Première apparition
  sort surveillance.log | grep ' DANGER$' | head -n 1

  # Dernière apparition
  sort surveillance.log | grep ' DANGER$' | tail -n 1
  ```

* **Classement des zones les plus instables dans le temps :**
  Pour mesurer la fréquence de changement d'état de chaque zone sans script externe, on regroupe les logs par zone (`-k2,2`) puis par date (`-k1,1`), on fusionne les états identiques consécutifs avec `uniq`, et on compte les séquences restantes par zone :
  ```bash
  sort -k2,2 -k1,1 surveillance.log | cut -d' ' -f2,3 | uniq | cut -d' ' -f1 | uniq -c | sort -nr
  ```
  *(Note : le compteur affiché correspond au nombre de séquences d'états distinctes, soit `nombre de transitions + 1` en incluant l'état initial).*