# Déclik — une photo, un copier-coller, une question

Déclik utilise la webcam pour photographier ce que vous voulez montrer à ChatGPT.
Cliquez sur l'aperçu ou sur **Prendre et copier la photo**, puis collez l'image
dans votre conversation avec **Ctrl + V** et envoyez votre question.

Ce dépôt contient la **version 1.5.1**. La référence source de la version
initiale et l'empreinte actuelle figurent dans `provenance.json`.

## Télécharger et utiliser

Téléchargez [Déclik 1.5.1](https://github.com/Botaneo-project/declik/releases/tag/v1.5.1),
extrayez le ZIP et ouvrez **index.html** dans Edge ou Chrome.
Autorisez ensuite l'accès à la caméra. Aucun logiciel supplémentaire, compte
propre à Déclik ou clé API n'est nécessaire pour cette version locale.

En téléchargeant le dépôt avec **Code > Download ZIP**, ouvrez plutôt
**dist/index.html** après extraction. Sur Mac, utilisez **⌘ + V** pour coller.

## Fonctions

- Mise à jour automatique des onglets ouverts, sans rechargement d’une galerie contenant des photos.
- Interface compacte avec les réglages et l’aide repliés.
- Mode clair ou sombre, avec choix mémorisé dans ce navigateur.

- Capture au clic sur l'aperçu ou sur le bouton.
- Case **Vue miroir** pour inverser l’aperçu horizontalement, avec choix mémorisé. Les photos copiées et enregistrées gardent leur sens d’origine.
- Choix de la caméra lorsque plusieurs sont détectées.
- Option pour activer automatiquement la caméra aux prochaines ouvertures,
  mémorisée dans ce navigateur ; elle est désactivée par défaut.
- Agrandissement des photos au clic et affichage à leur taille réelle.
- Avertissement du navigateur avant de quitter ou recharger une galerie non vide,
  lorsque le navigateur prend en charge cet avertissement.
- Galerie de six photos au maximum ; aucune photo n'est remplacée automatiquement.
- Copie d'une photo ou de toute la galerie sous forme d'une seule planche numérotée.
- Enregistrement individuel en PNG.
- Affichage de la résolution réelle.
- Autofocus ou mise au point manuelle uniquement si le navigateur et la caméra
  exposent ces réglages.

## Données et confidentialité

Les images sont traitées en mémoire dans le navigateur. Déclik n'envoie aucune
photo à un serveur et n'utilise pas le microphone. Les photos disparaissent
de la galerie lorsque la page est fermée ou rechargée. Les fichiers enregistrés
et le contenu du presse-papiers ne sont pas effacés par cette fermeture.

Les choix d'activation automatique, de thème et de vue miroir sont enregistrés dans le stockage local
du navigateur. Les photos ne sont pas enregistrées dans ce stockage.
Le bouton **Éteindre** désactive également l'activation automatique.
Au démarrage, l'accès automatique est tenté uniquement si le navigateur annonce
que l'autorisation caméra est déjà accordée. Sinon, l'utilisateur doit cliquer
sur **Activer la caméra**. L'autorisation reste gérée par le navigateur.
Le choix ne se synchronise pas entre appareils et peut être effacé avec les
données du site. Si le stockage local est bloqué, le réglage reste temporaire.

Le collage puis l'envoi du message dans ChatGPT restent à votre initiative.
Déclik ne lit pas vos conversations et ne s'y connecte pas automatiquement.

## Version hébergée et favoris Chrome

[Ouvrir Déclik sur nferon.fr](https://nferon.fr/declik/) : l'application est
accessible directement, sans téléchargement et sans compte propre à Déclik.
Autorisez la caméra dans votre navigateur pour prendre les photos.

Le dossier `dist/` peut être déposé sur un hébergement **HTTPS**, à la racine
ou dans un sous-dossier. Il n'y a aucune compilation ni serveur applicatif.
Sur Apache, son fichier `.htaccess` demande au navigateur de vérifier la version
à chaque chargement. Déclik recherche aussi les nouvelles publications toutes les
30 secondes quand il est visible, et au retour sur l’onglet. Il attend la fin
d’une interaction, capture ou copie, puis recharge si la galerie est vide.
Si des photos restent dans la galerie, il annonce la mise à jour et attend leur
retrait pour éviter de les perdre. La caméra active est reprise après la mise
à jour si le navigateur a déjà accordé son autorisation.
Ajoutez l'adresse publiée aux favoris Chrome : avec le même compte Google et
la synchronisation des favoris activée, le lien est accessible sur les autres
appareils. Les photos et les permissions de caméra ne sont pas synchronisées.

## Compatibilité et tests

La capture et le collage ont été essayés par l'auteur avec une Logitech C920.
Les autres combinaisons de webcam et de navigateur restent à tester.
L'outil demande 1920 × 1080 ; la résolution obtenue dépend du matériel.

Si le presse-papiers est refusé, utilisez **Copier** sous la photo ou
**Enregistrer**, puis joignez le fichier à votre message. Si la caméra ne
démarre pas, vérifiez les permissions et fermez les applications qui l'utilisent.
Sur un hébergement, une adresse HTTPS est nécessaire pour l'accès à la caméra.

Pour vérifier l'intégrité et la syntaxe de la copie de référence, avec Node.js :

```sh
node scripts/verify.cjs
node scripts/test-gallery.cjs
node scripts/test-session.cjs
node scripts/test-updates.cjs
```

Ce contrôle n'utilise pas de webcam et ne remplace pas le test dans le navigateur.
Pour signaler un problème, indiquez navigateur, système, webcam et étapes
dans les [issues du dépôt](https://github.com/Botaneo-project/declik/issues).

## Préparer une publication

Après toute modification, lancer `node scripts/prepare-release.cjs` avant les
vérifications. Ce script recalcule le repère de publication et `dist/version.json`.
Il détecte une modification même si le numéro de version n’a pas changé.
Remplacer la page publiée, puis publier `version.json` en dernier. Les onglets
chargés avec une version antérieure à 1.5 doivent être rechargés une seule fois
pour installer ce mécanisme. Les fichiers locaux ouverts en `file:` ne sont
pas concernés par les mises à jour en ligne.
