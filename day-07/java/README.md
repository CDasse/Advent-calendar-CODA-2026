# 🎄 Défi : Le temps sous influence

## 📖 Contexte de l'incident

Ce matin à l'atelier, le lutin **Tiko** a disparu, laissant son terminal allumé. En inspectant les journaux d'activité (*logs*), une anomalie temporelle flagrante est apparue : Tiko semblait s'être déconnecté **1 heure avant** de s'être connecté.

```
[07:45:37] Luma s’est connecté
[07:45:38] Brum a réparé 1 traîneau
[07:45:38] Tiko s’est connecté
[07:45:39] Tiko a assemblé 1 train
[06:45:39] Tiko s’est déconnecté

```

## 🔍 Diagnostic de l'anomalie

L'analyse de la classe `Workshop.java` et de `TimeFormatter.java` a révélé une incohérence dans le référentiel temporel utilisé lors de la création des événements :

* La méthode `logout()` appelait `LocalDateTime.now(c)`, où `c` est une horloge réglée sur **UTC** (`Clock.systemUTC()`).

* Toutes les autres méthodes (`login`, `assemble`, `packageToys`, `repair`) appelaient `LocalDateTime.now()` sans paramètre, utilisant ainsi l'**horloge locale du système** (qui présente un décalage de `+01:00` par rapport à UTC).

Mélanger des horodatages locaux et UTC dans une même chronologie provoquait ce saut dans le passé lors de la déconnexion.

## 🛠️ Correction et validation (TDD)

1. **Test de non-régression (`WorkshopTest.java`) :** Ajout d'un test vérifiant que l'ordre chronologique des `timestamp` entre les événements est bien respecté (`login` antérieur à `logout`).

2. **Harmonisation de l'horloge (`Workshop.java`) :** Utilisation systématique de l'horloge `c` (`now(c)`) pour l'ensemble des événements enregistrés dans l'atelier afin de garantir un référentiel unique (UTC).

## 🚀 Pistes d'amélioration (Architecture)

* **Injection de dépendances :** Plutôt que d'accéder à la variable statique globale `TimeFormatter.c`, injecter l'instance de `Clock` via le constructeur de `Workshop` (avec un constructeur par défaut utilisant `Clock.systemUTC()`).

* **Tests déterministes et rapides :** Grâce à l'injection de `Clock`, il devient possible d'utiliser une horloge contrôlée (comme `Clock.fixed(...)` ou une horloge incrémentale) dans `WorkshopTest` pour tester le temps sans ralentir l'exécution avec des `Thread.sleep()`.

## 💡 Leçon retenue

> Toujours manipuler et stocker les dates et heures dans un **référentiel unique** (idéalement UTC) au cœur de l'application, et ne convertir vers un fuseau local qu'au moment de l'affichage.