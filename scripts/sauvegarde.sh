#!/usr/bin/env bash
# Sauvegarde la base PostgreSQL de Go Finder dans un fichier compressé (une fois par jour au maximum)

# Arrête le script à la première erreur, sur une variable inconnue ou dans une commande enchaînée en échec
set -euo pipefail

# Dossier du projet : le dossier parent du dossier "scripts" où se trouve ce fichier
RACINE="$(cd "$(dirname "$0")/.." && pwd)"
# Dossier des sauvegardes : en dehors du projet, pour ne jamais les envoyer sur GitHub
DOSSIER="$HOME/sauvegardes-go-finder"
# Nombre de sauvegardes conservées (les plus anciennes sont supprimées)
GARDER=14
# Date du jour, utilisée pour ne faire qu'une sauvegarde par jour
JOUR="$(date +%Y-%m-%d)"
# Nom complet du fichier de sauvegarde, avec la date et l'heure
FICHIER="$DOSSIER/go-finder-$(date +%Y-%m-%d_%H%M).sql.gz"

# Crée le dossier des sauvegardes s'il n'existe pas
mkdir -p "$DOSSIER"
# Réserve le dossier à ton compte : il contient des données d'utilisateurs
chmod 700 "$DOSSIER"
# Écrit l'heure de début dans le journal
echo "[$(date '+%F %T')] Début de la sauvegarde"

# Une sauvegarde par jour suffit, sauf si on lance le script avec l'option --force
if [ "${1:-}" != "--force" ] && ls "$DOSSIER"/go-finder-"$JOUR"_*.sql.gz >/dev/null 2>&1; then
  # Explique pourquoi rien n'est fait
  echo "Une sauvegarde existe déjà aujourd'hui : rien à faire."
  # Quitte sans erreur
  exit 0
fi

# Se place à la racine du projet pour que docker compose trouve docker-compose.yml
cd "$RACINE"

# Si la base n'est pas démarrée, on s'arrête sans erreur
if ! docker compose ps --status running --services 2>/dev/null | grep -qx "db"; then
  # Explique pourquoi rien n'est fait
  echo "La base de données n'est pas démarrée : sauvegarde ignorée."
  # Quitte sans erreur
  exit 0
fi

# Supprime le fichier temporaire si quelque chose échoue avant la fin
trap 'rm -f "$FICHIER.tmp"' EXIT

# Exporte la base depuis le conteneur (les identifiants sont lus dans le conteneur) puis compresse le résultat
docker compose exec -T db sh -c 'pg_dump --clean --if-exists --no-owner -U "$POSTGRES_USER" -d "$POSTGRES_DB"' | gzip > "$FICHIER.tmp"

# Un fichier presque vide signale un échec de l'export
if [ "$(stat -c %s "$FICHIER.tmp")" -lt 200 ]; then
  # Affiche l'erreur sur la sortie d'erreur
  echo "La sauvegarde est vide : abandon." >&2
  # Quitte avec un code d'erreur
  exit 1
fi

# Donne son nom définitif au fichier
mv "$FICHIER.tmp" "$FICHIER"
# Réserve le fichier à ton compte
chmod 600 "$FICHIER"
# Confirme la réussite avec la taille du fichier
echo "Sauvegarde créée : $FICHIER ($(du -h "$FICHIER" | cut -f1))"

# Supprime les sauvegardes les plus anciennes au-delà du nombre à conserver
ls -1t "$DOSSIER"/go-finder-*.sql.gz | tail -n +$((GARDER + 1)) | xargs -r rm --
