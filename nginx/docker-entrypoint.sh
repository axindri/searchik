#!/bin/sh
set -eu

DOMAIN="${DOMAIN:-localhost}"
LE_CERT="/etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
LE_KEY="/etc/letsencrypt/live/${DOMAIN}/privkey.pem"
LOCAL_CERT="/etc/nginx/ssl/fullchain.pem"
LOCAL_KEY="/etc/nginx/ssl/privkey.pem"
HTTPS_CONF="/etc/nginx/conf.d/https.conf"
REDIRECT_CONF="/etc/nginx/conf.d/redirect.conf"

mkdir -p /etc/nginx/conf.d /etc/nginx/ssl
rm -f "$HTTPS_CONF" "$REDIRECT_CONF"

USE_LE=0
if [ -f "$LE_CERT" ] && [ -f "$LE_KEY" ]; then
  SSL_CERT="$LE_CERT"
  SSL_KEY="$LE_KEY"
  USE_LE=1
  echo "Using Let's Encrypt certificates for ${DOMAIN}"
elif [ -f "$LOCAL_CERT" ] && [ -f "$LOCAL_KEY" ]; then
  SSL_CERT="$LOCAL_CERT"
  SSL_KEY="$LOCAL_KEY"
  echo "Using local certificates from /etc/nginx/ssl"
else
  echo "No TLS certificates found — generating self-signed for ${DOMAIN}"
  openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
    -keyout "$LOCAL_KEY" \
    -out "$LOCAL_CERT" \
    -subj "/CN=${DOMAIN}" >/dev/null 2>&1
  SSL_CERT="$LOCAL_CERT"
  SSL_KEY="$LOCAL_KEY"
fi

export DOMAIN SSL_CERT SSL_KEY
envsubst '${DOMAIN} ${SSL_CERT} ${SSL_KEY}' \
  < /etc/nginx/templates/https.conf.template \
  > "$HTTPS_CONF"

if [ "$USE_LE" = "1" ]; then
  envsubst '${DOMAIN}' \
    < /etc/nginx/templates/redirect.conf.template \
    > "$REDIRECT_CONF"
  echo "HTTP→HTTPS redirect enabled for ${DOMAIN}"
fi

exec nginx -g 'daemon off;'
