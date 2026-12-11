# 🎄 Mission : Enquête sur `surveillance.log`

L'objectif de cette mission : explorer le fichier `surveillance.log` à la seule force des commandes Unix (`grep`, `cut`, `sort`, `uniq`, `head`, `tail`) pour traquer d'étranges ouvertures de portails... et sauver Noël (ou presque) ! ❄️

## Anatomie du fichier `surveillance.log`

Chaque ligne du fichier contient trois informations séparées par un espace :
1. **Horodatage** au format ISO 8601 (`AAAA-MM-JJTHH:MM:SSZ`) — *Petit piège du père Noël : les lignes sont complètement mélangées dans le fichier !* 🎁
2. **Nom de la zone** surveillée.
3. **Statut** de la zone (`STABLE`, `ACTIF`, `DANGER`).

---

## Étapes de l'enquête & Résultats

### 1. Repérer les ouvertures de portails
On commence par isoler toutes les lignes qui se terminent par le statut critique `DANGER` :

```bash
grep ' DANGER$' surveillance.log
```

> **Aperçu du résultat (les premières lignes) :**
> ```text
> 2026-12-10T05:30:21Z HAWKINS-LAB DANGER
> 2026-12-10T05:30:34Z UPSIDE-GATE DANGER
> 2026-12-10T05:30:45Z HAWKINS-LAB DANGER
> 2026-12-10T05:31:03Z LIBRARY DANGER
> 2026-12-10T05:31:08Z POWER-STATION DANGER
> ```

---

### 2. Cartographier les zones touchées
On extrait uniquement le nom des zones concernées (colonne 2) et on supprime les doublons pour dresser la liste des endroits à risque :

```bash
grep ' DANGER$' surveillance.log | cut -d' ' -f2 | sort -u
```

> **Résultat obtenu :**
> ```text
> BYERS-HOUSE
> CONTROL-ROOM
> CREEL-HOUSE
> DOWNTOWN
> HAWKINS-HIGH
> HAWKINS-LAB
> HAWKINS-MIDDLE-SCHOOL
> HOSPITAL
> LIBRARY
> MAIN-STREET
> MIRKWOOD-FOREST
> MONITOR-ALPHA
> MONITOR-BETA
> OBSERVATORY
> OLD-FARM
> POWER-STATION
> QUARRY
> RADIO-TOWER
> RIFT-01
> RIFT-02
> SENSOR-HUB
> STARCOURT-MALL
> UPSIDE-GATE
> WATER-TOWER
> ```

---

### 3. Compter les dégâts

* **Nombre total d'ouvertures de portail :**
  ```bash
  grep -c ' DANGER$' surveillance.log
  ```
  > **Résultat :** `497` ouvertures détectées ! 😱

* **Classement des zones les plus touchées :**
  ```bash
  grep ' DANGER$' surveillance.log | cut -d' ' -f2 | sort | uniq -c | sort -nr
  ```
  > **Résultat obtenu :**
  > ```text
  > 47 UPSIDE-GATE
  > 36 RIFT-02
  > 34 RIFT-01
  > 34 CREEL-HOUSE
  > 32 HAWKINS-LAB
  > 22 OLD-FARM
  > 22 MIRKWOOD-FOREST
  > 20 SENSOR-HUB
  > 20 RADIO-TOWER
  > 20 MONITOR-ALPHA
  > 18 HAWKINS-HIGH
  > 18 CONTROL-ROOM
  > 18 BYERS-HOUSE
  > 17 MAIN-STREET
  > 16 QUARRY
  > 15 LIBRARY
  > 15 DOWNTOWN
  > 14 STARCOURT-MALL
  > 14 POWER-STATION
  > 14 OBSERVATORY
  > 14 HOSPITAL
  > 13 WATER-TOWER
  > 13 HAWKINS-MIDDLE-SCHOOL
  > 11 MONITOR-BETA
  > ```

---

### 4. Remonter le temps et repérer les zones instables

* **Première et dernière apparition chronologique d'un portail :**
  Comme les logs sont dans le désordre, un petit coup de `sort` s'impose avant de regarder tout en haut et tout en bas :
  ```bash
  # Première alerte enregistrée
  sort surveillance.log | grep ' DANGER$' | head -n 1

  # Dernière alerte enregistrée
  sort surveillance.log | grep ' DANGER$' | tail -n 1
  ```
  > **Résultats obtenus :**
  > * **Première apparition :** `2026-12-10T05:30:21Z HAWKINS-LAB DANGER`
  > * **Dernière apparition :** `2026-12-10T08:58:53Z SENSOR-HUB DANGER`

* **Quelles sont les zones les plus instables dans le temps ?** 
Plutôt que de calculer des écarts de dates à la main, on regroupe les logs par zone (`-k2,2`) puis par ordre chronologique (`-k1,1`), on écrase les états identiques qui se suivent avec `uniq`, et on compte combien de fois chaque zone change d'état :
  
  ```bash
  sort -k2,2 -k1,1 surveillance.log | cut -d' ' -f2,3 | uniq | cut -d' ' -f1 | uniq -c | sort -nr
  ```
  > **Résultat obtenu :**
  > ```text
  > 191 UPSIDE-GATE
  > 168 RIFT-01
  > 168 CREEL-HOUSE
  > 163 RADIO-TOWER
  > 163 HAWKINS-MIDDLE-SCHOOL
  > 162 HAWKINS-LAB
  > 161 SENSOR-HUB
  > 161 OLD-FARM
  > 160 MIRKWOOD-FOREST
  > 157 HAWKINS-HIGH
  > 156 MONITOR-ALPHA
  > 155 POWER-STATION
  > 152 CONTROL-ROOM
  > 149 RIFT-02
  > 147 BYERS-HOUSE
  > 146 STARCOURT-MALL
  > 146 HOSPITAL
  > 143 QUARRY
  > 140 OBSERVATORY
  > 139 DOWNTOWN
  > 137 MONITOR-BETA
  > 135 MAIN-STREET
  > 134 LIBRARY
  > 127 WATER-TOWER
  > ```
  *(Petite précision : ce score compte le nombre de séquences d'états distinctes, soit `nombre de transitions + 1` en comptant l'état de départ).*
