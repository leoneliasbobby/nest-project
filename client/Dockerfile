# Stage 1: Build React application
FROM node:22.14.0-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Default "/api" = same origin, proxied to the backend by nginx.conf
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
