# Chef T

Application de commande en ligne du restaurant **Chef T** (Lomé, Togo).
Le client parcourt le menu, choisit ses plats et options, paie, puis la commande part au restaurant par **WhatsApp**.
L'app existe en version **web** (PWA installable) et en version **mobile** (Android / iOS) avec Expo.

> Projet de démonstration : les paiements (Mixx, Flooz, carte) sont **simulés** et les données (panier, commandes, profil) restent **sur l'appareil** (AsyncStorage). Aucun serveur, aucune base de données.

## Fonctions

- **Accueil** : plat du moment, catégories, plats populaires, carte fidélité, événement, contacts.
- **Menu** : recherche et filtres par catégorie.
- **Fiche plat** : options (taille, suppléments), quantité, prix calculé en direct.
- **Panier** : livraison ou retrait, zones de livraison, codes promo, minimum de commande, livraison offerte.
- **Commande** : nom, téléphone, adresse, créneau, moyen de paiement.
- **Suivi** : état de la commande (reçue → en cuisine → en livraison → livrée) et renvoi du récapitulatif par WhatsApp.
- **Historique**, **fidélité** (points et récompenses), **profil** (et remise à zéro des données).
- **Admin** : tableau des commandes, statistiques du jour, ouverture/fermeture, disponibilité des plats. Protégé par un code.

## Prérequis

- [Bun](https://bun.sh) (scripts et serveur de prévisualisation)
- [Node.js](https://nodejs.org) 20 ou plus récent (outils Expo)
- Pour le mobile : l'application **Expo Go** sur le téléphone, ou Android Studio pour un build natif
- Pour l'APK : Android SDK, JDK 17 (ou plus récent) et un `ninja` récent (voir plus bas)

```bash
bun install
```

## Lancer le web

```bash
bun run web
```

Expo démarre le serveur de développement et ouvre la version web dans le navigateur.
Pour un build statique :

```bash
bun run build:web     # génère dist/
bun run preview       # sert dist/ sur http://127.0.0.1:8081
```

## Lancer le mobile

```bash
bun run start
```

Puis :

- **Expo Go** : scanne le QR code affiché dans le terminal avec l'appareil photo (Android) ou l'appareil photo de l'iPhone.
- **Android natif** : `bun run android` (nécessite Android Studio et un émulateur ou un téléphone branché en USB).
- **iOS natif** : `bun run ios` (macOS et Xcode uniquement).

Le web et le mobile utilisent le même code : `src/app` (écrans) et `src/lib` (données, état, thème).

## Construire l'APK Android

```bash
bash tools/build-apk.sh
```

Le script compile en mode `release` et écrit **`build/chef-t.apk`**.
La compilation prend 10 à 20 minutes au premier lancement.

Le script copie les sources dans `C:/ct/app` puis compile là-bas. Ce détour évite la limite de longueur de chemin de Windows et les espaces dans le nom du dossier. Il utilise des chemins propres à la machine de développement :

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `ANDROID_HOME` | `C:/Users/<nom>/AppData/Local/Android/Sdk` | Android SDK |
| `JAVA_HOME` | `C:/Program Files/Android/Android Studio/jbr` | JDK fourni par Android Studio |
| `WORK` | `C:/ct` | dossier de compilation court |

Sur une autre machine, adapte ces chemins en haut de `tools/build-apk.sh`. Le dossier `android/` est généré localement (`npx expo prebuild`) et n'est **pas** versionné.

## Réglages

Tous les réglages du restaurant sont dans **`src/lib/data.ts`**, objet `config` :

```ts
export const config = {
  phone: '+22892068004',            // numéro affiché et appelé
  phoneDisplay: '+228 92 06 80 04',
  whatsapp: 'https://wa.me/22892068004',  // bouton WhatsApp
  whatsappNumber: '22892068004',    // numéro qui reçoit les commandes
  instagram: 'https://www.instagram.com/chef_t2280/',
  minOrder: 2500,                   // minimum de commande en FCFA
  freeDeliveryFrom: 12000,          // livraison offerte à partir de ce montant
  adminPin: '2280',                 // code d'accès à l'écran admin
};
```

- **Numéro WhatsApp** : change `whatsappNumber` (format international sans `+` ni espace, ex. `22892068004`) et `whatsapp` (lien `wa.me`). Le récapitulatif de commande part sur ce numéro.
- **Nom, téléphone, Instagram** : mêmes champs `phone`, `phoneDisplay`, `instagram`.
- **PIN admin** : change `adminPin`. Le code actuel est affiché à l'écran de connexion admin : retire la mention dans `src/app/admin.tsx` (ligne « Code de démonstration ») avant la mise en production.

Autres réglages dans le même fichier : produits et options (`products`, `categories`), zones de livraison et frais (`zones`), codes promo (`promos`), récompenses fidélité (`rewards`).

## Codes promo de démonstration

| Code | Effet | Minimum |
| --- | --- | --- |
| `CHEFT10` | −10 % sur le sous-total | 3 000 FCFA |
| `KARA500` | −500 FCFA | 2 500 FCFA |
| `LIVRAISON0` | livraison offerte | 5 000 FCFA |

## Structure

```
src/app/            écrans (expo-router)
  index, menu, plat/[id], panier, checkout, commande/[id]
  commandes, fidelite, compte, infos, admin
src/components/     composants d'interface (Header, TabBar, ProductCard, ui)
src/lib/            data.ts (catalogue + config), store.tsx (état + stockage),
                    theme.ts (couleurs, polices), format.ts (FCFA, dates, téléphone),
                    whatsapp.ts (message et envoi de commande)
public/             manifest PWA, service worker, icônes
tools/              serve.ts (serveur local du build), build-apk.sh (APK Android)
assets/             images de marque et icônes
```

## Vérifications

```bash
bun run typecheck     # TypeScript strict
bun run build:web     # build web
```

## Données locales

Panier, commandes, profil et état du restaurant sont enregistrés dans le navigateur ou le téléphone sous les clés `cheft.v1.*`.
Le bouton **Effacer mes données de démonstration** de l'écran Compte efface tout.

## Sécurité

Le dépôt ne contient aucun fichier sensible : pas de `.env`, pas de clé de signature (`.jks`, `.keystore`, `.pem`), pas de `local.properties`, pas de `node_modules` ni de build.
Le PIN admin est un code de démonstration, pas une authentification réelle : il est visible dans le code. Pour un vrai déploiement, ajoute une authentification côté serveur.
