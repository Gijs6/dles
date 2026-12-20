FROM node:26-slim AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts

FROM node:26-slim AS build
RUN apt-get update \
	&& apt-get install -y --no-install-recommends poppler-utils \
	&& rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY . .
RUN BINAS_DIR=/out/binas node scripts/binasdle.ts cut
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
COPY --from=build /app/build build
COPY --from=build /app/package.json package.json
COPY --from=build /out/binas binas
COPY src/data/unicodle data/unicodle
RUN mkdir -p /data
VOLUME ["/data"]
EXPOSE 4000
CMD ["node", "build"]
