# Image de l'API DevBoard
FROM node:26-alpine
 
# Applique les correctifs de sécurité publiés pour Alpine depuis la construction de l'image de base
RUN apk upgrade --no-cache
 
ENV NODE_ENV=production
WORKDIR /app
 
# Dépendances d'abord : cette couche reste en cache tant que package*.json ne change pas
COPY package*.json ./
# Production seulement, sans scripts d'installation ; npm ne sert qu'à installer, on le retire ensuite
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
           /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg
 
COPY src ./src
 
# Le dossier de données appartient à l'utilisateur "node", fourni par l'image officielle
RUN mkdir -p /app/data && chown node:node /app/data
USER node
 
# La version est gravée dans l'image au moment du build
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION \
    PORT=3000 \
    DATA_FILE=/app/data/tasks.json
EXPOSE 3000
 
CMD ["node", "src/server.js"]
