# Chapitre 8 — Les températures fracturées (Example Mapping)

## Contexte du défi

Dans ce chapitre, l'objectif n'est pas encore d'écrire du code, mais de **découvrir et formaliser les règles métier** qui relient l'évolution de séquences de trois relevés de température à l'état d'une zone (`DORMANT`, `RÉVEIL`, `OUVERTURE`, `STABLE`, `DANGER`).

Avant d'implémenter l'algorithme, cette étape permet d'aligner la compréhension du domaine et d'identifier les zones d'ombre à partir des *User Stories* et des premières séries de mesures observées.

## Démarche : Example Mapping

Pour structurer cette analyse, j'ai utilisé la méthode de l'**Example Mapping** sur Miro selon le découpage suivant :
- 🟨 **User Stories** : les besoins métier exprimés pour chaque état de zone.
- 🟦 **Règles** : les critères d'acceptation déduits de l'énoncé et des observations.
- 🟩 **Exemples** : les séquences concrètes illustrant chaque règle (issues des données fournies ou construites pour tester les limites).
- 🟥 **Questions** : les ambiguïtés, seuils manquants et cas limites à clarifier auprès des experts métier avant de passer au développement.

## Livrable

👉 **[Consulter le tableau Miro de l'Example Mapping](https://miro.com/app/board/uXjVEEvDLfk=/?share_link_id=27786564842)**

## Principaux points d'attention identifiés

L'atelier a permis de faire ressortir plusieurs questions clés à lever avant l'implémentation :
- **Seuils de température** : comment distinguer objectivement une température « basse » (`DORMANT`) d'une température « élevée » (`STABLE`), alors que la température brute est initialement présentée comme secondaire ?
- **Calcul des variations** : l'écart critique d'une `OUVERTURE` ou d'un `DANGER` s'évalue-t-il sur l'amplitude globale de la séquence (1re à 3e mesure) ou entre deux relevés consécutifs ?
- **Indépendance des séquences** : chaque séquence de trois mesures est-elle analysée isolément ou dépend-elle de l'historique précédent (notamment pour expliquer le cas `6, 0, -6` classé en `DANGER`) ?
- **Cas non couverts** : quel comportement adopter face à des séquences absentes des règles actuelles (baisse lente, oscillations légères, etc.) ?