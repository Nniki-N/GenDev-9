FROM node:22-slim AS builder
WORKDIR /app

COPY package.json package-lock.json* ./

RUN npm install

COPY . .

RUN npm run build


FROM node:22-slim
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY package.json package-lock.json* ./

RUN npm install --only=production

COPY --from=builder /app/dist ./dist

EXPOSE 8080

CMD ["npm", "start"]