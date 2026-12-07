FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=https://api.hustleispractical.com
ARG VITE_API_FALLBACK_URL=http://179.67.233.188:8080
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_API_FALLBACK_URL=$VITE_API_FALLBACK_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf.template /etc/nginx/templates-src/default.conf.template
COPY docker-entrypoint.sh /docker-entrypoint.sh
COPY --from=build /app/dist /usr/share/nginx/html
RUN chmod +x /docker-entrypoint.sh
EXPOSE 80
EXPOSE 5500
ENTRYPOINT ["/docker-entrypoint.sh"]
