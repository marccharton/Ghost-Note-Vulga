# Ghosty · bible du personnage

![Planche d'expressions](images/ghosty-expressions.jpg)

Mascotte des vidéos Ghost-Note Vulga, validée le 26/12/2026.

**Le bon terme** : l'image `images/ghosty-expressions.jpg` est une **planche d'expressions** (« expression sheet »). Le dossier complet d'un personnage (allure, poses, expressions, règles) s'appelle une **bible du personnage**, ou « model sheet ».

## Qui il est

- **Un petit fantôme avec un casque sur les oreilles**, clin d'œil à Ghost-Note
- **Son rôle** : accompagner. Il écoute avec nous, réagit et montre ce dont on parle
- **Sa place** : présent, jamais envahissant. Il peut se fondre un peu dans le fond clair, c'est voulu
- **Il ne parle pas** : il réagit, et il chante

## Son allure

- **Corps** : drap blanc arrondi, bas en vagues
- **Bras** : deux moignons souples, sans doigts
- **Visage** : grands yeux ovales bleu nuit, joues roses, petite bouche
- **Casque** : toujours sur la tête, rose comme le do

| Élément | Couleurs |
|---|---|
| Drap, du clair au foncé | `#FFFFFF`, `#E9ECFB`, `#BFC6EC` |
| Casque, du clair au foncé | `#FF7FA0`, `#F21D5E`, `#B01257` |
| Traits du visage | `#16224A` |
| Joues, langue | `#FF7FA0` |

## Ses huit expressions

| Expression | Visage | Bras | Quand |
|---|---|---|---|
| **Il écoute** | Yeux fermés, petit sourire | Vers le casque | On fait entendre un son |
| **Surpris** | Yeux ronds, sourcils levés, bouche en O | Levés | Quelque chose apparaît |
| **Il montre** | Yeux ouverts ou clin d'œil, sourire | Un bras tendu | On désigne un élément |
| **Il réfléchit** | Regard de côté, un sourcil levé, bouche ondulée | Une main au menton | Une question est posée |
| **Il a compris !** | Yeux plissés de joie, grand sourire | En l'air | Le déclic |
| **Ça frotte** | Yeux serrés, bouche en zigzag | Contre le casque | Une dissonance |
| **Il chante** | Yeux fermés, bouche ouverte, sourcils émus | Écartés | Ça sonne bien |
| **Pas convaincu** | Paupières tombantes, bouche plate | Ballants | Un compromis, un doute |

## Comment il bouge

- **Il vole**, jamais au sol
- **Au repos** : il flotte, monte et descend doucement, son drap ondule
- **En déplacement**
  - Départ et arrivée en douceur
  - Il penche dans le sens du mouvement
  - Il s'étire un peu quand il monte ou descend vite
- **Changement d'expression** : caché derrière un clignement
- **Clignements** : de temps en temps, irréguliers
- **Quand il chante**
  - La bouche s'ouvre et se ferme en rythme
  - Il se balance et rebondit
  - Des notes naissent autour de lui, montent et disparaissent (rose, violet, jaune, bleu)

## Où il se place

- À côté de ce qu'il montre, jamais devant une information
- Il change de place pendant la scène : il ne reste pas figé dans un coin
- **Exemple, scène des harmoniques** : il arrive en volant, écoute la note entière, saute d'une onde à l'autre en les montrant, puis chante quand tout revient

## Dans le code

- `src/shared/ghosty/Ghosty.tsx` : corps, visage, expressions, pose
- `src/shared/ghosty/NotesMusique.tsx` : les notes autour de lui

## Encore à faire

- Expressions déjà animées : écoute, surpris, montre, a compris, chante
- Expressions dessinées mais pas encore animées : réfléchit, ça frotte, pas convaincu
