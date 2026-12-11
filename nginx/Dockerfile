FROM nginx:1.27-alpine

RUN apk add --no-cache openssl gettext \
    && rm -f /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/nginx.conf
COPY https.conf.template /etc/nginx/templates/https.conf.template
COPY redirect.conf.template /etc/nginx/templates/redirect.conf.template
COPY docker-entrypoint.sh /docker-entrypoint-custom.sh
RUN chmod +x /docker-entrypoint-custom.sh

ENTRYPOINT ["/docker-entrypoint-custom.sh"]
