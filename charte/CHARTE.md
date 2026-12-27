# Charte Ghost-Note Vulga · style « Air »

Source de vérité du style, reprise en code dans `src/shared/theme.ts`. Personnage : `GHOSTY.md`.

Style validé le 26/12/2026. Remplace l'ancien style « pellicule », abandonné.

## L'idée

- **Clair et frais**, ça respire
- **Isométrique** : des petits blocs qu'on a l'impression de pouvoir prendre en main
- **L'onde se voit dans l'eau** : le son est une onde, et une onde, ça marche aussi dans l'eau
- **Chaque concept peut avoir sa représentation** : la base reste commune, la mise en scène change

## Couleurs

### Fond et texte

| Rôle | Code | Origine |
|---|---|---|
| Fond crème | `#F7F4EF` | Matière Sonore |
| Texte bleu nuit | `#0D1A2E` | Matière Sonore |
| Bleu signature (cercles, eau) | `#0096C7` | Matière Sonore |

### Une couleur fixe par rôle

Trois tons par volume : dessus, face droite, face gauche.

| Rôle | Dessus | Face droite | Face gauche | Origine |
|---|---|---|---|---|
| Do, la note de départ (rose) | `#FF7FA0` | `#F21D5E` | `#B01257` | Propre à Ghost-Note Vulga |
| Sol, la note comparée (violet) | `#B490FF` | `#7B2FFF` | `#4F16BE` | Violet de Matière Sonore |
| Ce qui est en commun (jaune) | `#FFE680` | `#FFC933` | `#F0A21C` | Propre à Ghost-Note Vulga |
| La note qui frotte (vert) | `#7FE3AE` | `#1FB866` | `#0F7A43` | Vert de Matière Sonore |
| Autres notes, blocs clairs | `#D5F1F8` | `#A5DDEC` | `#6FC3DB` | Déclinaison du bleu |
| Socles | `#FFFFFF` | `#E6EDF2` | `#C5D5E0` | Neutre |

### Eau

- **Surface** : `#D9F6FC`, `#A9E6F4`, `#74D0E8`
- **Couches, de haut en bas** : `#4FC0DF`, `#1FA9D2`, `#0096C7`, `#0079A8`
- **Fine bande en surface** : la couleur de la note

### En sourdine

- Ce qu'on n'entend pas passe en gris clair, sans disparaître ni s'arrêter

## Typographie

- **Recursive**, une seule police
  - Graisse maximale (1000)
  - Décontraction à fond (CASL 1)
  - Droite, jamais penchée
- **Titres** : environ 120 px, sur deux lignes, centrés, une ligne en couleur
- **Nom de la chaîne** : jamais dans l’image, voir « Zone protégée »
- **Étiquettes** (×1, ×2, do, sol) : posées sur les faces des blocs, en perspective

## Formes

- **Vue** : isométrique, angle fixe, sans point de fuite
- **Aplats nets** : pas de dégradé, pas de contour
- **Ombres** : lilas, franches, sur le dessus des blocs seulement
- **Trois matières**
  - Blocs : pour compter et comparer
  - Eau : dès qu'on parle d'onde
  - Bouées jaunes : les points d'une onde qui ne bougent pas

## Mouvement

- **L'eau en fond** : la surface de la mer en ronds concentriques, à plat, dans le même repère isométrique que les objets
  - Au repos, elle respire doucement
  - **Elle réagit au son** : chaque note part du pied de l'objet et se propage jusqu'aux bords. Régulière quand ça sonne bien, hachée quand ça frotte, plus serrée quand c'est plus aigu
  - Pas d'horizon : les objets sont posés dans un espace indéfini, jamais au-dessus d'une mer au loin
- **Sons d'habillage** : rares, doux, et toujours dans les blancs de la voix (vague entre deux scènes, sweep, goutte, « poum »)
- **Eau** : une formule d'onde qui avance. Pas d'éclaboussures, pas de gouttes, pas de simulation de liquide
- **Blocs** : ils poussent depuis le sol, avec un léger rebond
- **Vraies proportions** : les ondes suivent les vrais rapports entre les notes (3 pour 2, ×1, ×2, ×3…). Seule la vitesse est ralentie pour l'œil
- **Principe du filtre** : tout est là du début à la fin. On n'ajoute rien, on laisse seulement passer ce qu'on veut faire entendre

## Proximité avec Matière Sonore

Objectif : qu'on sente un même écosystème, sans confondre les deux.

| Repris de Matière Sonore | Propre à Ghost-Note Vulga |
|---|---|
| Fond crème, texte bleu nuit | Isométrique, blocs en volume |
| Bleu signature, violet, vert | Rose du do, jaune du commun |
| Cercles concentriques, leur respiration | Police Recursive (Matière Sonore est en Gabarito) |
| L'eau comme matière du son | Ghosty |

**À trancher un jour** : le design system de Matière Sonore demande de ne pas mélanger ses codes avec ceux de Ghost-Note. Ici, le rapprochement est voulu : la règle est à assouplir si on le garde.

## À éviter

- **Ce qui fait « IA »**
  - Fond brun avec crème et or
  - Petites étiquettes façon code
  - Même gabarit partout, tout empilé à gauche
  - Dégradé orange et violet sous du verre
- **Ce qui a été écarté**
  - Pellicule, ambiance cinéma
  - Univers sombres, néons, glitch
  - Esthétique psytrance
  - Boîte avec le titre écrit sur ses faces

## Son

- Sons doux, assez aigus pour un téléphone : do de départ à 262 Hz, un do à 65 Hz y est presque inaudible
- Les notes se jouent entre les phrases, jamais sous la voix, au même niveau d'écoute qu'elle (`audio.entreVoix` dans `theme.ts`)
- Ce qu'on entend et ce qu'on voit en couleur viennent de la même commande

## Format

- Vertical, 1080 × 1920, 30 images par seconde
- Garder libres le haut, le bas et la droite : voir « Zone protégée »

## Zone protégée

- Instagram, TikTok et YouTube recouvrent le haut, le bas et la droite de l'image. Tout ce qui compte tient entre 200 et 1500 px de haut, et à gauche de 936 px sous le niveau de Ghosty (`src/shared/cadre.tsx`).
- Un épisode place ses scènes dans `<Cadre>`. La mer, elle, reste plein écran.
- Pas de logo ni de nom de chaîne dans l'image : la plateforme les affiche déjà, et le nom peut changer.
- Pas de sous-titres dans l'image : les titres disent déjà l'essentiel. Un fichier `.srt`, tiré de `voix.ts`, accompagne chaque vidéo.
