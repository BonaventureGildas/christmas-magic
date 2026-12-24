# Christmas Magic Experience 🎄✨

**Christmas Magic Experience** est une application web interactive permettant de créer et de partager des cartes de vœux de Noël animées et personnalisées.

Développée avec HTML5, CSS3 et JavaScript natif, elle fonctionne sans framework, sans backend et sans installation de dépendances.

## Fonctionnalités

- **Cartes personnalisées :** création de surprises de Noël avec le prénom du destinataire.
- **Vœux personnalisés :** possibilité d'ajouter jusqu'à 10 messages de 150 caractères chacun.
- **Liens de partage :** génération automatique de liens contenant les informations de personnalisation et les vœux.
- **Partage :** envoi des surprises via WhatsApp et copie des liens.
- **Expérience interactive :** ouverture animée d'un cadeau virtuel et découverte progressive du message.
- **Effets visuels :** neige animée, cadeaux, ballons, sapins, Pères Noël, confettis et feux d'artifice.
- **Musique :** plusieurs mélodies de Noël générées par synthèse audio.
- **Effets sonores :** bruitages indépendants pour accompagner les animations.
- **Interface responsive :** adaptation aux écrans mobiles, tablettes et ordinateurs.
- **Aucune installation :** application entièrement exécutée dans le navigateur.

## Technologies utilisées

| Technologie | Utilisation |
|---|---|
| HTML5 | Structure de l'application |
| CSS3 | Mise en page, animations et responsive design |
| JavaScript (Vanilla) | Logique applicative, personnalisation et interactions |
| Web Audio API | Génération des musiques et effets sonores |
| Canvas API | Animations graphiques et effets visuels |
| Web Share API | Partage natif sur les appareils compatibles |
| Clipboard API | Copie des liens personnalisés |

## Installation et utilisation

Aucune installation de dépendance n'est nécessaire.

1. Cloner le dépôt :

   ```bash
   git clone <URL_DU_DEPOT>
   ```

2. Accéder au dossier du projet :

   ```bash
   cd christmas-magic
   ```

3. Ouvrir `index.html` dans un navigateur ou utiliser un serveur local de développement.

## Personnalisation des surprises

Les liens générés utilisent des paramètres d'URL pour transmettre les informations de personnalisation.

Exemple :

```text
https://example.com/?to=Marie&v=...
```

- `to` : prénom du destinataire.
- `pour` : mode de partage destiné à plusieurs personnes.
- `v` : liste des vœux personnalisés encodée au format JSON Base64URL.

Les données sont intégrées directement dans le lien. Aucun serveur ni stockage distant n'est nécessaire.

**Confidentialité :** l'encodage Base64URL ne constitue pas un chiffrement. Toute personne possédant le lien peut accéder aux vœux qu'il contient.

## Partage et aperçu des liens

Les métadonnées Open Graph et Twitter Card permettent de définir le titre, la description et l'image d'aperçu lors du partage sur les plateformes compatibles.

L'aperçu utilise une image commune à toutes les surprises. La personnalisation du contenu affiché dans l'aperçu nécessite une infrastructure serveur spécifique.

## Musique et effets sonores

Les mélodies sont générées par synthèse audio et comprennent notamment :

- Joy to the World
- Peuple fidèle
- Les anges dans nos campagnes
- Deck the Halls
- The First Noël
- We Wish You a Merry Christmas
- Douce nuit
- Jingle Bells
- Mon beau sapin
- Une berceuse originale

La lecture audio dépend des règles d'autorisation du navigateur et peut nécessiter une interaction de l'utilisateur.

## Structure du projet

```text
christmas-magic/
│
├── index.html
│
├── assets/
│   ├── images/
│   └── icons/
│
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
│
└── js/
    ├── config.js
    ├── effects.js
    ├── fireworks.js
    ├── music.js
    ├── sfx.js
    ├── sharing.js
    ├── personalization.js
    └── main.js
```

## Licence et ressources

Les polices utilisées sont distribuées sous licence SIL Open Font License (OFL) :

- Cinzel Decorative
- Nunito
- Great Vibes

© 2026 — Christmas Magic Experience.