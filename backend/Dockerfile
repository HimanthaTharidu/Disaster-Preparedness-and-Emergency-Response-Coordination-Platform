# Full install. Also used to run the migrations and the seed, which need the Prisma CLI.
FROM node:26-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npx prisma generate --config prisma7.config.ts

# What actually runs: no dev packages and no root user.
FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --omit=optional --ignore-scripts && npm cache clean --force
COPY --from=build /app/node_modules/.prisma node_modules/.prisma
COPY . .
USER node
EXPOSE 3000
CMD ["node", "index.js"]
