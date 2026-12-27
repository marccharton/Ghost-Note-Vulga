# Ghost-Note Vulga : série de vidéos de vulgarisation musicale

Projet Remotion et Three.js qui produit des vidéos verticales courtes (environ 1 minute) pour Ghost-Note, la marque de transmission musicale de Marc Charton.
**Un dossier = un épisode = une vidéo.** Tous les épisodes partagent la même charte, les mêmes briques et le même personnage, Ghosty.

Le contexte privé, les visuels et les pistes explorées sont dans le dossier Drive du projet (« Ghost-Note Vulga »). **Son `AGENTS.md` décrit tout le process**, de l'idée à la publication, et où trouver quoi. Ce qui reste à faire est dans les issues du dépôt. Les idées de vidéos aussi : une issue par idée, étiquette « idée de vidéo ».
Ce qui est propre à une vidéo est dans `2 - Vidéos/<slug>/`, dont la voix de Marc (`voix/`). **Ce dépôt est public : ne jamais y committer les enregistrements.** Pour un rendu, les copier dans `src/episodes/<slug>/voix/`, ignoré par git.

## Arborescence

```
ghost-note-vulga/
├── CLAUDE.md                  ← ce fichier, règles du projet
├── README.md                  ← mise en route
├── charte/
│   ├── CHARTE.md              ← style « Air » : couleurs, formes, mouvement (source de vérité)
│   ├── GHOSTY.md              ← bible du personnage
│   └── images/                ← planche d'expressions
├── public/fonts/              ← police Recursive
├── scripts/
│   ├── generate-audio.mjs     ← génère les WAV depuis un audio.config.json
│   └── generer-srt.mjs        ← génère les sous-titres depuis voix.ts
└── src/
    ├── Root.tsx               ← une <Composition> par module des deux registres
    ├── shared/                ← tout ce qui sert à plusieurs épisodes
    │   ├── theme.ts           ← tokens de la charte (couleurs, police, volumes)
    │   ├── iso/               ← projection isométrique, Bloc, Boule, TrancheEau, Bassin
    │   ├── decor/             ← Eau (le fond, qui réagit aux notes), Ondes (cercles des logos)
    │   ├── sons/              ← sons d'habillage et leur lecteur
    │   ├── voix/              ← Voix découpée par phrases, montage()
    │   ├── ghosty/            ← Ghosty, ses trajets, NotesMusique
    │   ├── text/              ← Titre, Titres successifs, chargement de la police
    │   └── lib/               ← animation, fréquences et notes
    ├── episodes/              ← les vidéos à publier
    │   ├── index.ts           ← registre
    │   ├── _template/         ← modèle à copier
    │   └── 01-quinte/         ← storyboard, écrans de référence, sons
    └── essais/                ← tests de style, jamais publiés
        ├── index.ts           ← registre
        └── filtre-harmoniques/
```

## Règles de travail

1. **Le texte vient de Marc.** Script, voix off et titres sont écrits avec son vocabulaire et sa pédagogie. Ne jamais inventer une explication : demander.
   - **Jamais de tutoiement** : des formes neutres avec « on » (« on a F, la fondamentale », pas « t'as F »).
2. **Le storyboard validé est le cahier des charges.** Timings, textes et animations viennent de `src/episodes/<slug>/storyboard.md`. Un storyboard marqué « Script à refaire » ne s'anime pas.
3. **La charte est la seule source de style.** `charte/CHARTE.md` et `src/shared/theme.ts`. Aucune couleur en dur dans les scènes.
4. **Ghosty suit sa bible.** `charte/GHOSTY.md` : il accompagne, change d'expression, ne cache jamais une information.
5. **Rester simple.** L'eau est une formule d'onde. Pas de simulation de liquide, pas d'effet gratuit.
6. **Périmètre strict par épisode.** Quand on travaille sur un épisode, ne modifie aucun autre épisode. Si une brique manque, ajoute-la dans `src/shared/` et signale-le.
7. **Briques partagées stables.** Avant de changer l'une d'elles, vérifie ses usages.
8. **Avancer par paliers.** Une scène, une validation, puis la suite.
9. **Toujours par une PR** vers `main`.
10. **Exports numérotés** : images et vidéos portent leur version au début du nom (`v0.2-…`). v0.x tant que Marc n'a pas validé, v1.0 ensuite. Ne jamais écraser une ancienne version. Détail dans l'`AGENTS.md` du Drive.

## Contrat d'un épisode ou d'un essai

`index.tsx` exporte :

```ts
export const meta: EpisodeMeta = {
  id: 'quinte',                 // id de composition Remotion (lettres, chiffres, tirets)
  slug: '01-quinte',
  title: 'Pourquoi la quinte sonne bien ?',
  durationInFrames: 1860,
  fps: 30,
  width: 1080,
  height: 1920,
};
export const Episode: React.FC = () => { /* <Sequence> des scènes */ };
```

Puis une ligne dans le registre, `src/episodes/index.ts` ou `src/essais/index.ts`.

## Conventions techniques

- Format : 1080 × 1920, 30 fps. Timings en frames, relatifs au début de chaque scène.
- Une scène = un composant dans `scenes/`, monté dans une `<Sequence>`. Les bornes viennent d'un objet `SCENES`, dans `scenes.ts`. Le fond est posé une fois pour tout l'épisode.
- **Ghosty** : une liste d'étapes passée à `ghostyA()`. La dernière pose d'une scène est la première de la suivante.
- **Repère isométrique** : x vers la droite et le bas, y vers la gauche et le bas, z vers le haut. `project()` donne le pixel, `isoMatrix()` pose un texte sur une face.
- **Volumes** : dans un `<SceneIso>`. Textes et visage de Ghosty dans un SVG par-dessus.
- **Uniforms des shaders** : les valeurs qui changent à chaque image passent par `uniforms-nom-value={…}`. Modifier l'objet `uniforms` à la main fige l'image au rendu.
- **Sourdine** : `gris={1}` sur un volume éteint sa couleur sans l'arrêter.
- Les ondes sont calculées depuis les vraies fréquences ou les vrais rapports. Jamais de tracé copié à la main.
- **Voix et notes** : `montage()` enchaîne phrases et notes, et calcule la durée de la scène. Repères par `dit(phrases, secondes)` et `note(nom)`, jamais d'image écrite en dur.
- **Eau du fond** : chaque scène exporte ses `ECHOS`, les sons qui font bouger l'eau.
- Animations : `interpolate` avec `clamp`, ou `spring`. Rien ne dépend de `Math.random()` ni de l'horloge.
- Texte à l'écran en français, avec les accents.

## Commandes

```
npm run dev                                         # Remotion Studio
npm run lint                                        # ESLint et TypeScript
node scripts/generate-audio.mjs filtre-harmoniques  # génère les sons d'un épisode ou d'un essai
node scripts/generer-srt.mjs 01-quinte out/quinte.srt  # fichier de sous-titres d'un épisode
npx remotion render essai-filtre-harmoniques out/essai.mp4
```

Sans carte graphique (serveur, cloud, GitHub Actions) : ajouter `--gl=swangle` au rendu.

## Créer un nouvel épisode

1. Copier `src/episodes/_template/` vers `src/episodes/NN-sujet/`.
2. Partir de l'explication dictée par Marc, en tirer le script, le faire valider. Le script à lire est un Markdown dans le dossier Drive de la vidéo (`script-a-lire.md`, jamais un Google Doc) : un titre par fichier audio, l'écran en citation italique, le texte à dire en gras.
3. Remplir `storyboard.md` et `audio.config.json`.
4. Animer scène par scène, puis ajouter l'épisode au registre.
5. Une fois la vidéo rendue, déposer dans le `rendu-final` du Drive : la vidéo, la couverture (une affiche, modèle `01-quinte/Couverture.tsx`), le `.srt` et une `fiche-publication.md` (titre, description, tags). Modèle et textes communs : `fiche-chaine.md`, à la racine du Drive.
