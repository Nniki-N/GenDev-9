FROM node:22-slim AS builder
WORKDIR /app

ARG TARGET_VERTICAL

COPY package.json package-lock.json ./
COPY . .

RUN npm ci
RUN npm run build --workspace=shared || true

WORKDIR /app/insurance
RUN npm run build

RUN mkdir -p dist/src && cp src/mock_data.json dist/src/mock_data.json || true

FROM node:22-slim
WORKDIR /app

COPY --from=builder /app /app
WORKDIR /app/insurance

EXPOSE 8080
ENV PORT=8080
ENV NODE_ENV=production

CMD ["npm", "start"]