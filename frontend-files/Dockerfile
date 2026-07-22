# OptiSched frontend (React + Vite) served by nginx.
# Built from the project root context (see docker-compose.yml).
FROM node:20-alpine AS build

WORKDIR /app
COPY frontend-files/package.json frontend-files/package-lock.json* ./
RUN npm install

COPY frontend-files/ ./
# VITE_API_BASE_URL is left unset on purpose: apiClient defaults to "/api",
# which nginx proxies to the backend container (same origin -> no CORS).
RUN npm run build

FROM nginx:alpine
COPY frontend-files/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
