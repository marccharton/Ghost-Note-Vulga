<p align="center">
  <img src="docs/images/banniere.png" alt="Ghosty explique : la théorie musicale et l'acoustique, en images et en sons. Ghosty, un petit fantôme au casque, chante derrière deux cubes, do et sol." width="100%">
</p>

<h1 align="center">Des vidéos courtes pour comprendre la musique</h1>

<p align="center">
  Pourquoi ça sonne, pourquoi ça frotte, ce qu'il y a dans un son.<br>
  Une question par vidéo, une voix, des formes qu'on a envie d'attraper, et <b>Ghosty</b>, un petit fantôme au casque.
</p>

---

## Le projet

**Ghosty explique** est une chaîne de vulgarisation musicale de **Ghost-Note**, la marque de transmission musicale de Marc Charton. Sa première série porte sur les fondamentaux de la théorie musicale et de l'acoustique.

Ici, les vidéos s'écrivent en code : les ondes, les rapports entre les notes et les sons sont calculés depuis les vraies fréquences.

- 🎙️ **La voix commande** : elle est enregistrée d'abord, les images se calent dessus
- 🔊 **Les notes jouent entre les phrases**, jamais sous la voix
- 🌊 **La mer réagit au son** : régulière quand ça sonne bien, hachée quand ça frotte
- 👻 **Ghosty accompagne** : il écoute, montre, chante, grimace. Il ne parle pas

## Les vidéos

### 1 · Pourquoi do et sol sonnent bien ?

> Quand on joue un do, il y a déjà un sol dedans.

<p align="center">
  <img src="docs/images/couverture.jpg" width="15.5%" alt="Couverture : pourquoi do et sol sonnent bien ?">
  <img src="docs/images/scene-1.jpg" width="15.5%" alt="Do et sol, ça sonne bien">
  <img src="docs/images/scene-2.jpg" width="15.5%" alt="Ces multiples, les harmoniques">
  <img src="docs/images/scene-3.jpg" width="15.5%" alt="Un rapport de 3 pour 2">
  <img src="docs/images/scene-4.jpg" width="15.5%" alt="Do et sol s'entrecoupent">
  <img src="docs/images/scene-5.jpg" width="15.5%" alt="Il apparaît rapidement">
</p>

2 min 06, cinq scènes, version 1.0. Le détail est dans le [storyboard](src/episodes/01-do-et-sol-sonnent-bien/storyboard.md).

**Et ensuite ?** Le triton, la série harmonique, les tempéraments, le demi-ton, les cents… Les idées sont dans les [issues](https://github.com/marccharton/ghost-note-vulga/issues).

## Fabriquer une vidéo

| | Étape | Qui | Ce qu'on fait |
|---|---|---|---|
| 1 | **Idée** | Marc | Une issue, étiquette « idée de vidéo ». Une vidéo répond à une seule question |
| 2 | **Explication** | Marc | Dictée à l'oral, avec ses vrais mots |
| 3 | **Script** | IA, puis Marc | Un script court tiré de la dictée, une partie par scène, à corriger et valider |
| 4 | **Voix** | Marc | Un enregistrement par scène, puis un nettoyage toujours identique |
| 5 | **Scènes** | IA | Storyboard, puis animation scène par scène, calée sur la voix finale |
| 6 | **Montage** | IA | La vidéo entière, la couverture, les sous-titres `.srt` et la fiche de publication |
| 7 | **Validation** | Marc | Au casque, en entier. Tout passe alors en v1.0 |
| 8 | **Publication** | Marc | Instagram, puis TikTok et YouTube |

**Trois règles qui font gagner du temps**

1. **Toutes les voix avant la première scène.** Recaler une scène coûte plus cher que refaire une prise.
2. **On ne rend que ce qui change.** Une scène à corriger, une scène à rendre.
3. **Pas de perfectionnisme.** Une idée en plus devient une issue, pas une scène en plus.

**Les versions** : chaque export porte son numéro au début du nom, par exemple `v0.2-scene-1a-do-et-sol.jpg`. On reste en `v0.x` jusqu'à la validation, qui donne la `v1.0`.

## Essayer

Il faut [Node.js](https://nodejs.org) 22 ou 24.

```bash
npm install
npm run dev
```

Le Studio de Remotion s'ouvre dans le navigateur. Choisir `do-et-sol` pour voir la première vidéo.

> [!NOTE]
> La vidéo y est **muette côté voix** : les enregistrements ne sont pas dans ce dépôt, qui est public. Les notes, elles, y sont.

```bash
# la vidéo entière
npx remotion render do-et-sol out/do-et-sol.mp4

# la couverture
npx remotion still couverture-do-et-sol out/couverture.png

# les sous-titres
node scripts/generer-srt.mjs 01-do-et-sol-sonnent-bien out/do-et-sol.srt
```

Sans carte graphique, ajouter `--gl=swangle` aux deux premières.

## Où trouver quoi

| Je cherche | C'est là |
|---|---|
| Le style : couleurs, formes, mouvement | [`charte/CHARTE.md`](charte/CHARTE.md) |
| Ghosty, ses expressions, ses règles | [`charte/GHOSTY.md`](charte/GHOSTY.md) |
| Les vidéos | [`src/episodes/`](src/episodes) |
| Le modèle d'une nouvelle vidéo | [`src/episodes/_template/`](src/episodes/_template) |
| Les briques communes | [`src/shared/`](src/shared) |
| Les consignes pour les IA | [`AGENTS.md`](AGENTS.md) |
| Ce qui reste à faire | [Les issues](https://github.com/marccharton/ghost-note-vulga/issues) |

Les voix, les scripts et les vidéos finales vivent dans le Drive du projet, privé.

---

<p align="center">
  Fait à Toulouse par <b>Ghost-Note</b>, avec Remotion, Three.js et Claude Code.
</p>
