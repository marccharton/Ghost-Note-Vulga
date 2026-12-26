# Ghost-Note Vulga

Vidéos verticales de vulgarisation musicale, avec Remotion, Three.js et Claude Code.

![Scène des harmoniques](src/episodes/01-quinte/ecrans/scene-1-harmoniques.jpg)

## Mise en route

```
npm install
npm run dev
```

Le Studio s'ouvre dans le navigateur. Choisir `essai-filtre-harmoniques` pour voir le style animé.

## Où trouver quoi

- **Style** : `charte/CHARTE.md`
- **Ghosty, la mascotte** : `charte/GHOSTY.md`
- **Les vidéos** : `src/episodes/`
- **Les tests** : `src/essais/`
- **Reste à faire** : les issues du dépôt

## Fabriquer une vidéo

1. **Expliquer** : l'explication est dictée, avec ses vrais mots
2. **Écrire** : on en tire un script court, puis le storyboard
3. **Dire** : enregistrer la voix off
4. **Animer** : une scène à la fois, calée sur la voix
5. **Rendre** : `npx remotion render <id> out/<slug>.mp4`

Sur une machine sans carte graphique, ajouter `--gl=swangle`.

## Ancien style

Le premier style, façon pellicule de cinéma, a été abandonné. Son code reste dans l'historique, au commit `808277e`.
