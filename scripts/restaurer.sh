#!/usr/bin/env bash
# Restaure la base de Go Finder à partir d'une sauvegarde (par défaut : la plus récente)

# Arrête le script à la première erreur, sur une variable inconnue ou dans une commande enchaînée en échec
set -euo pipefail

# Dossier du projet : le dossier parent du dossier "scripts" où se trouve ce fichier
RACINE="$(cd "$(dirname "$0")/.." && pwd)"
# Dossier où se trouvent les sauvegardes
DOSSIER="$HOME/sauvegardes-go-finder"
# Fichier à restaurer : celui donné en argument, sinon la sauvegarde la plus récente
FICHIER="${1:-$(ls -1t "$DOSSIER"/go-finder-*.sql.gz 2>/dev/null | head -n 1)}"

# Arrête si aucun fichier n'a été trouvé
if [ -z "$FICHIER" ] || [ ! -f "$FICHIER" ]; then
  # Explique le problème
  echo "Aucune sauvegarde trouvée dans $DOSSIER"
  # Quitte avec un code d'erreur
  exit 1
fi

# Affiche le fichier choisi
echo "Fichier à restaurer : $FICHIER"
# Avertit que les données actuelles seront remplacées
echo "ATTENTION : cette opération remplace toutes les données actuelles de la base."
# Demande une confirmation explicite
read -r -p "Tapez OUI en majuscules pour continuer : " REPONSE
# Annule si la réponse n'est pas exactement OUI
if [ "$REPONSE" != "OUI" ]; then
  # Confirme l'annulation
  echo "Annulé : rien n'a été modifié."
  # Quitte avec un code d'erreur
  exit 1
fi

# Se place à la racine du projet pour que docker compose trouve docker-compose.yml
cd "$RACINE"
# Décompresse la sauvegarde et l'envoie à PostgreSQL ; s'arrête à la première erreur SQL
gunzip -c "$FICHIER" | docker compose exec -T db sh -c 'psql -v ON_ERROR_STOP=1 -q -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
# Confirme la réussite
echo "Restauration terminée. Redémarre l'API (Ctrl + C puis npm run dev dans le dossier server)."
