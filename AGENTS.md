# Déclik

- Adresse officielle unique : https://nferon.fr/declik/.
- Remplacer la publication à cette adresse ; conserver les sauvegardes hors du dossier web.
- Avant toute publication, lancer `node scripts/prepare-release.cjs`, puis les vérifications.
  Ce script recalcule le repère de publication à chaque modification, même si le numéro reste identique.
- Déployer l'index puis `dist/version.json` en dernier. Ne pas publier de manifeste annonçant
  une page qui n'est pas encore disponible. Conserver la revalidation HTTP du dossier.
- Préserver les photos d'une session ouverte : ne jamais recharger automatiquement une galerie non vide.
- Ne pas enregistrer les photos dans un stockage persistant pour les mises à jour.
- Ne jamais publier les scripts d'accès à l'hébergement ni leurs identifiants.
