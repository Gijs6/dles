FROM node:26-slim AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts

FROM node:26-slim AS binas
RUN apt-get update \
	&& apt-get install -y --no-install-recommends poppler-utils \
	&& rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY package.json binas.pdf ./
COPY scripts/binasdle.ts scripts/binasdle.ts
COPY src/games/binasdle/crops.ts src/games/binasdle/crops.ts
COPY src/data/binasdle src/data/binasdle
RUN BINAS_DIR=/out/binas node scripts/binasdle.ts cut

FROM node:26-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY . .
RUN npx svelte-kit sync && npm run build

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production
ENV TZ=Europe/Amsterdam
ENV HOST=0.0.0.0
ENV PORT=4000
ENV PROTOCOL_HEADER=x-forwarded-proto
ENV HOST_HEADER=x-forwarded-host
ENV DATA_DIR=/data
ENV BINAS_DIR=/app/binas
COPY --from=binas /out/binas binas
COPY --from=build /app/build build
COPY --from=build /app/package.json package.json
COPY src/data/unicodle data/unicodle
RUN mkdir -p /data
VOLUME ["/data"]
EXPOSE 4000
CMD ["node", "build"]
