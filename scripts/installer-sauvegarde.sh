#!/usr/bin/env bash
# Installe la sauvegarde automatique : une fois par jour à 13h, et au démarrage de l'ordinateur

# Arrête le script à la première erreur, sur une variable inconnue ou dans une commande enchaînée en échec
set -euo pipefail

# Dossier du projet : le dossier parent du dossier "scripts" où se trouve ce fichier
RACINE="$(cd "$(dirname "$0")/.." && pwd)"
# Dossier des sauvegardes
DOSSIER="$HOME/sauvegardes-go-finder"

# Crée le dossier des sauvegardes
mkdir -p "$DOSSIER"
# Réserve le dossier à ton compte
chmod 700 "$DOSSIER"
# Rend les scripts exécutables
chmod +x "$RACINE/scripts/sauvegarde.sh" "$RACINE/scripts/restaurer.sh"

# Vérifie que le programme de tâches planifiées (cron) est présent
if ! command -v crontab >/dev/null 2>&1; then
  # Explique comment l'installer
  echo "Le programme cron est absent. Installe-le avec : sudo apt install cron"
  # Quitte avec un code d'erreur
  exit 1
fi

# Tâche 1 : tous les jours à 13h00
LIGNE_JOUR="0 13 * * * \"$RACINE/scripts/sauvegarde.sh\" >> \"$DOSSIER/journal.log\" 2>&1"
# Tâche 2 : 3 minutes après chaque démarrage de l'ordinateur, pour rattraper une sauvegarde manquée
LIGNE_DEMARRAGE="@reboot sleep 180 && \"$RACINE/scripts/sauvegarde.sh\" >> \"$DOSSIER/journal.log\" 2>&1"

# Lit les tâches déjà planifiées (vide s'il n'y en a pas)
ACTUEL="$(crontab -l 2>/dev/null || true)"
# Retire d'éventuelles anciennes lignes de sauvegarde, pour ne pas créer de doublons
NOUVEAU="$(printf '%s\n' "$ACTUEL" | grep -v 'scripts/sauvegarde.sh' || true)"
# Enregistre la liste complète : tes anciennes tâches, plus les deux nouvelles
printf '%s\n%s\n%s\n' "$NOUVEAU" "$LIGNE_JOUR" "$LIGNE_DEMARRAGE" | sed '/^$/d' | crontab -

# Informe l'utilisateur
echo "Sauvegarde automatique installée."
echo "Les sauvegardes seront dans : $DOSSIER"
# Lance tout de suite une première sauvegarde pour vérifier que tout fonctionne
"$RACINE/scripts/sauvegarde.sh" --force
