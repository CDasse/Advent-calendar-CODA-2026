# 🎄 Défi Jour 3 : Automatisation de la sauvegarde du registre

## 🎯 Objectif de la mission

Mettre en place une tâche planifiée (`cron`) sous Linux afin d'exécuter automatiquement le script `backup.sh` tous les jours à 6h00 UTC (moment où l'activité de l'Upside Down est au plus bas), sans modifier le script existant ni le lancer manuellement, tout en conservant un historique complet des exécutions dans `backup.log`.

## 🛠️ Configuration mise en place

Édition de la table cron de l'utilisateur via la commande :

```
crontab -e
```

Ajout de la configuration suivante :

```
TZ=UTC

0 6 * * * cd /chemin/vers/day-03 && ./backup.sh >> backup.log 2>&1
```


(Note : remplacer /chemin/vers/day-03 par le chemin absolu réel du répertoire contenant le script backup.sh.)

## 🔍 Explication détaillée de la solution

- `TZ=UTC` : Force `cron` à interpréter les horaires selon le fuseau horaire UTC, indépendamment du fuseau horaire local configuré sur le serveur.

- `0 6 * * *` : Planifie l'exécution tous les jours de l'année à 6h00 pile (`minute 0`, `heure 6`, `tous les jours du mois`, `tous les mois`, `tous les jours de la semaine`).

- `cd /chemin/vers/day-03 && ./backup.sh` :

    - `cron` s'exécute par défaut depuis le répertoire personnel de l'utilisateur (`/home/...`). Comme le script `backup.sh` utilise un chemin relatif (`BACKUP_DIR="santa/backups"`), il est indispensable de se déplacer d'abord dans le répertoire du projet avec `cd`.

    - L'opérateur `&&` garantit que `./backup.sh` ne sera lancé que si le déplacement dans le répertoire a réussi.

- `>> backup.log 2>&1` :

    - `>>` ajoute les nouveaux logs à la fin du fichier `backup.log` sans écraser l'historique des jours précédents.

    - `2>&1` redirige également la sortie d'erreur standard (`stderr`, canal `2`) vers la sortie standard (`stdout`, canal `1`) afin de capturer d'éventuelles anomalies ou perturbations dans le même fichier de log.

## 🧪 Méthode de vérification (sans exécution manuelle)

Pour valider le bon fonctionnement du job automatique sans lancer `backup.sh` à la main, il est possible de modifier temporairement la planification pour une exécution toutes les 5 minutes :

```
*/5 * * * * cd /chemin/vers/day-03 && ./backup.sh >> backup.log 2>&1
```

Une fois l'apparition des fichiers dans `santa/backups/` et des entrées dans `backup.log` vérifiée, on rétablit la fréquence quotidienne (`0 6 * * *`).

## 🚀 Pistes d'amélioration pour la production

- Rotation des logs (`logrotate`) : L'utilisation de `>>` fait grossir indéfiniment le fichier `backup.log`. Mettre en place une règle `logrotate` permettrait d'archiver, compresser et purger automatiquement les anciens journaux.

- Rétention des sauvegardes : Ajouter un nettoyage périodique des fichiers `.sql` les plus anciens dans `santa/backups/` pour éviter la saturation de l'espace disque.