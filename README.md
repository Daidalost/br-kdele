# Brøkcirklen

Interaktiv brøkcirkel til 6. klasse, bygget over det fysiske brøkcirkel-sæt (hele, halve, 3-, 4-, 5-, 6-, 8-, 10- og 12-dele i samme farver).

## Cirklen
- Brikkerne ligner akryl (tykkelse, glans, skygge), løftes når man trækker dem og snapper på plads.
- I opgaverne lægges brikkerne **trin for trin** (trinviser over cirklen, "Næste trin" tjekker at det lagte passer):
  - **Plus:** læg 1. brøk → læg 2. brøk *ved siden af* (kan ikke lægges ovenpå) → læg fællesnævner-brikker ovenpå (halvtransparente).
  - **Minus:** læg 1. brøk → læg minusbrøken *ovenpå* (kun inden for den første brøk) – den del bliver skraveret/"fjernet" → læg fællesnævner-brikker på resten.
  - **Forlæng/forkort:** læg brøken → læg brikkerne med den kendte nævner ovenpå (to-trins-opgaver: de første tages af igen).
- Kun brikkerne i det aktuelle trin kan flyttes. "Forrige trin" og "Start forfra" findes under cirklen.
- Frit værksted: frit lag – tom plads → bund, oven på brikker → halvtransparent.

## Opgaver
Fire kategorier, 20 tilfældigt genererede opgaver i hver.

**Forlæng og forkort** – altid til en kendt nævner:
| Opgave | Del |
|---|---|
| 1–5 | Tæller 1 (fx 1/3 → 12-dele) |
| 6–10 | Tæller større end 1 (fx 5/6 → 12-dele) |
| 11–15 | Større spring og to trin (fx 8/12 = □/6 = □/3) |
| 16–20 | Papirmode – nævnere uden for sættet |

**Plus og minus**:
| Opgave | Del |
|---|---|
| 1–5 | Fællesnævneren er givet |
| 6–10 | Find selv fællesnævneren |
| 11–15 | Sværere (bl.a. tre brøker) |
| 16–20 | Papirmode |

- Plus/minus giver altid et resultat mellem 0 og 1. Alle lige store brøker godkendes som svar.
- Efter 2 forkerte forsøg kan eleven få vist svaret.

## Udvikling
```
npm install
npm run dev
```
Vercel bygger automatisk med `npm run build` (Vite, output i `dist`).
