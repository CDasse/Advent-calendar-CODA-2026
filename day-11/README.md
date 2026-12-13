# JOur 11 - Refactoring du Rover

## 1. Problèmes découverts dans le code d'origine

L'analyse du comportement non-déterministe du rover a mis en évidence plusieurs anomalies majeures :

* **Effet de bord caché dans `getPosition()` :** la méthode de lecture modifiait silencieusement la coordonnée `x` à chaque appel, rendant l'état du rover imprévisible selon le nombre de fois où sa position était consultée.
* **Couplage entre actions et observations :** les méthodes de déplacement et de rotation (`moveForward()`, `moveBackward()`, `turnLeft()`, `turnRight()`, `teleport()`) déclenchaient systématiquement un `scan()` et retournaient son résultat. Cela écrasait le résultat d'un scan explicite (`'S'`) lors des mouvements suivants et faussait la valeur finale de `lastScan`.
* **Commande `'X'` non prise en compte :** le caractère `'X'` n'était pas traité dans la boucle `execute()`, provoquant un comportement implicite au lieu d'une gestion claire.
* **Tests couplés aux effets de bord :** les tests existants (`RoverTests` et `RoverTruthTests`) s'appuyaient sur les scans déclenchés involontairement par les déplacements plutôt que sur la commande `'S'`.

---

## 2. Corrections apportées

* **Suppression des effets de bord dans les méthodes de lecture :** `getPosition()` retourne désormais uniquement une instance de `Position(x, y)` sans altérer les coordonnées du rover.
* **Séparation des actions et du scan :** les méthodes de mouvement, de rotation et de téléportation ont désormais un type de retour `void` et ne modifient que l'état interne (`x`, `y`, `direction`). Seule la commande `'S'` appelle `scan()` et met à jour `lastResult`.
* **Gestion explicite de la commande `'X'` :** ajout de l'appel à `executeInternalRoutine()` dans `execute()` pour traiter explicitement `'X'` comme une opération neutre (sans impact sur la position, la direction ou le dernier scan).
* **Mise à jour de la suite de tests (`RoverTests`) :** adaptation des assertions existantes (`lastScan = null` en l'absence de commande `'S'`) et ajout de tests dédiés pour `'S'` et `'X'`.

---

## 3. Concepts de programmation appliqués

* **CQS (Command-Query Separation) :** séparation stricte entre les **Commands** (méthodes qui modifient l'état du système sans renvoyer de valeur, comme `moveForward()`, `turnRight()`, `teleport()`) et les **Queries** (méthodes qui interrogent l'état sans le modifier, comme `getPosition()` et `scan()`).
* **Déterminisme et idempotence des lectures :** l'exécution d'une même séquence de commandes produit toujours exactement le même état final, et l'appel répété d'une méthode d'observation ne modifie jamais l'état du rover.