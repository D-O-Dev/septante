#!/bin/sh
# Envoie les changements sur GitHub. Le site se met ensuite à jour tout seul en 5 minutes environ.
cd "$(dirname "$0")" || exit 1
git add -A
git diff --cached --quiet || git commit -q -m "${1:-Mise à jour du $(date '+%d/%m/%Y %H:%M')}" || exit 1
git push -q origin main || { echo "L'envoi a échoué. Vérifiez votre connexion Internet."; exit 1; }
echo "C'est envoyé. Site à jour dans 5 minutes environ : https://rdsa.alwaysdata.net/septante/"
