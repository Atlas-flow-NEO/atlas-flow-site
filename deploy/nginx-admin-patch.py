"""Ajoute au site Nginx les règles du tableau de bord admin (idempotent).

- /admin : page servie par l'application, jamais indexée ;
- /api/admin/ : API admin, limite plus large que le chat ;
- /api/admin/login : 5 essais de mot de passe par minute et par IP.
Usage sur le VPS : python3 nginx-admin-patch.py && nginx -t && systemctl reload nginx
"""
from pathlib import Path

SITE = Path("/etc/nginx/sites-available/atlasneodig")
ZONES = Path("/etc/nginx/conf.d/atlas-admin-ratelimit.conf")

ZONES.write_text(
    "# Tableau de bord admin : navigation et connexion (essais de mot de passe).\n"
    "limit_req_zone $binary_remote_addr zone=admin:10m rate=10r/s;\n"
    "limit_req_zone $binary_remote_addr zone=adminlogin:10m rate=5r/m;\n"
)

BLOCK = """    # Tableau de bord admin (page + API) — voir chatbot/admin.py
    location = /admin {
        add_header X-Robots-Tag "noindex, nofollow" always;
        add_header Cache-Control "no-store" always;
        try_files /index.html =404;
    }
    location = /api/admin/login {
        limit_req zone=adminlogin burst=3 nodelay;
        limit_req_status 429;
        client_max_body_size 4k;
        proxy_pass http://127.0.0.1:8100;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    location /api/admin/ {
        limit_req zone=admin burst=20 nodelay;
        limit_req_status 429;
        client_max_body_size 16k;
        add_header X-Robots-Tag "noindex, nofollow" always;
        add_header Cache-Control "no-store" always;
        proxy_pass http://127.0.0.1:8100;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

"""

conf = SITE.read_text()
if "location = /admin {" in conf:
    print("déjà présent")
else:
    anchor = "    location /api/ {"
    if anchor not in conf:
        raise SystemExit("repère « location /api/ » introuvable")
    # Insérer avant chaque bloc /api/ (le bloc HTTPS ajouté par Certbot peut être distinct du bloc HTTP).
    conf = conf.replace(anchor, BLOCK + anchor)
    SITE.write_text(conf)
    print("ajouté")
