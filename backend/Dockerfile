FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY migrations ./migrations
COPY src ./src
USER node
# node 24 can run .ts files directly, so no build step needed
CMD ["node", "src/index.ts"]
