FROM oven/bun:1-alpine
WORKDIR /app

COPY package.json ./
RUN bun install --production

COPY src ./src
EXPOSE 8080

CMD ["bun", "src/index.ts"]
