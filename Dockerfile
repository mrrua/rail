# Rail's own Dockerfile (not Caravela's starter): the app is installed and
# built inside the image, so every Deploy runs exactly the code it built.
# Nothing is read from a mounted workspace except durable data ($CARAVELA_DATA).

FROM node:22.23.5-alpine3.24 AS build
RUN apk add --no-cache libc6-compat
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build \
  && cp -r public .next/standalone/ \
  && mkdir -p .next/standalone/.next \
  && cp -r .next/static .next/standalone/.next/

FROM node:22.23.5-alpine3.24
RUN apk add --no-cache libc6-compat
# Outside /app, so a workspace mounted at /app cannot hide the build.
WORKDIR /srv/rail
COPY --from=build /build/.next/standalone ./
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000
CMD ["node", "server.js"]
