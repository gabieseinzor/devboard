# Étape 1 : compiler le front avec Node
FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
# Cypress n'est pas utile pour compiler : on évite de télécharger son binaire (~500 Mo)
ENV CYPRESS_INSTALL_BINARY=0
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# Étape 2 : servir les fichiers statiques avec nginx (image finale légère, sans Node)
FROM nginx:stable-alpine
RUN apk upgrade --no-cache
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV PORT=80 API_UPSTREAM=http://api:3000
EXPOSE 80