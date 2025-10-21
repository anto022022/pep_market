FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable

COPY pnpm-lock.yaml ./
COPY package.json ./
COPY env ./

RUN pnpm install

COPY . .

RUN pnpm build

FROM node:20-alpine

WORKDIR /app

RUN corepack enable

COPY pnpm-lock.yaml ./
COPY package.json ./
COPY env /app/env

RUN pnpm install --prod

COPY --from=builder /app/dist ./dist

EXPOSE 8004

CMD ["node", "dist/main.js"]