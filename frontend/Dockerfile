FROM node:22-alpine AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

ARG VITE_BOT_USERNAME=searc4ik_bot
ARG VITE_GIT_SHA=unknown
ENV VITE_BOT_USERNAME=$VITE_BOT_USERNAME
ENV VITE_GIT_SHA=$VITE_GIT_SHA

RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
