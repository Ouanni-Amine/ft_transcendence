FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG DATABASE_URL="postgresql://build:build@localhost:5432/build"
RUN npx prisma generate && npm run build
CMD ["sh", "Devops/nextjs/entrypoint.sh"]