FROM node:24-bookworm-slim
# Prisma's engines need OpenSSL.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build && npm prune --omit=dev
# The SQLite database. Mount its folder and point DATABASE_URL into it, so
# SQLite's journal sits next to the database on the volume.
ENV NODE_ENV=production DATABASE_URL=file:/app/data.db3 PORT=3000
USER node
EXPOSE 3000
CMD ["sh", "-c", "exec npm run start -- --port $PORT"]
