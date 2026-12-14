FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY server.js ./
COPY public ./public

ARG APP_VERSION=1.0
ENV APP_VERSION=${APP_VERSION}
ENV PORT=3000
ENV NODE_ENV=production

USER node

EXPOSE 3000

CMD ["node", "server.js"]
