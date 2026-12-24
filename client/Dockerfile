# ÉTAPE 1 : construire le site avec Node
FROM node:20-bookworm-slim AS build
# Dossier de travail
WORKDIR /app
# Copie la liste des paquets (cache Docker)
COPY package*.json ./
# Installe les paquets : npm ci si le fichier lock existe, sinon npm install
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
# Copie le reste du code
COPY . .
# Reçoit l'adresse de l'API au moment du build (Vite l'intègre dans le code)
ARG VITE_API_URL
# Reçoit la clé Sentry au moment du build
ARG VITE_SENTRY_DSN
# Rend ces valeurs visibles par Vite
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SENTRY_DSN=$VITE_SENTRY_DSN
# Construit le site dans le dossier dist
RUN npm run build

# ÉTAPE 2 : servir le site avec Nginx (image finale légère)
FROM nginx:1.27-alpine
# Copie la configuration Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copie le site construit à l'étape 1
COPY --from=build /app/dist /usr/share/nginx/html
# Documente le port utilisé
EXPOSE 80
