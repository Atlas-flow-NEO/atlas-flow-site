#!/bin/sh
# Bloque l'accès Internet direct aux ports publiés par Docker (Odoo 8069, Strapi 1337, Astro 4321).
# Docker contourne UFW : ces règles passent par la chaîne DOCKER-USER, prévue pour ça.
# Les conteneurs restent joignables depuis le serveur lui-même (localhost, Nginx, tunnel SSH).
# Installé sur le VPS dans /usr/local/sbin/ et lancé au démarrage par docker-ports-lockdown.service.
PORTS="8069 1337 4321"
IFACE="eth0"

for ipt in iptables ip6tables; do
  $ipt -N DOCKER-USER 2>/dev/null || true
  for p in $PORTS; do
    rule="-i $IFACE -p tcp -m conntrack --ctorigdstport $p -j DROP"
    $ipt -C DOCKER-USER $rule 2>/dev/null || $ipt -I DOCKER-USER $rule
  done
done
