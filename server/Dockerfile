# Image de départ : Node.js 20 sur Debian allégé
FROM node:20-bookworm-slim
# Prisma a besoin d'openssl, on l'installe puis on nettoie le cache
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
# Dossier de travail dans le conteneur
WORKDIR /app
# On copie d'abord la liste des paquets (permet de réutiliser le cache Docker)
COPY package*.json ./
# On copie le schéma Prisma (nécessaire à la génération du client)
COPY prisma ./prisma
# Installe les paquets : npm ci si le fichier lock existe, sinon npm install
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
# Génère le client Prisma à partir du schéma
RUN npx prisma generate
# Copie tout le reste du code
COPY . .
# Documente le port utilisé par l'API
EXPOSE 4000
# Au démarrage : applique les migrations puis lance le serveur
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]
