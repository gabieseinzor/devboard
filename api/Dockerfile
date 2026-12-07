# Image de l'API DevBoard
# Volontairement simple (une seule étape) : l'optimisation multi-stage
# fait partie du TP du jour 3.
FROM node:26-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

ENV PORT=3000
ENV DATA_FILE=/app/data/tasks.json
EXPOSE 3000

CMD ["node", "src/server.js"]
