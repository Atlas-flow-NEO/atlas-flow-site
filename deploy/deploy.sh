#!/usr/bin/env sh
# Met en ligne le site sur le VPS Hostinger (Nginx, /var/www/atlasneodig).
# Usage, depuis le dossier atlas-flow-site :  sh deploy/deploy.sh
set -e
KEY="$HOME/.ssh/atlasneodig_vps"
HOST="root@2.24.149.95"

npm run build
scp -q -i "$KEY" -r dist/. "$HOST:/var/www/atlasneodig/"
ssh -i "$KEY" "$HOST" 'rm -f /var/www/atlasneodig/.htaccess; chown -R www-data:www-data /var/www/atlasneodig; nginx -t -q && systemctl reload nginx'
echo "En ligne : https://atlasneodig.com"
