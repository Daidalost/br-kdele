# Brøkcirklen

Interaktiv brøkcirkel til 6. klasse, bygget over det fysiske brøkcirkel-sæt (hele, halve, 3-, 4-, 5-, 6-, 8-, 10- og 12-dele i samme farver).

## Cirklen
- Brikkerne ligner akryl (tykkelse, glans, skygge), løftes når man trækker dem og snapper på plads.
- Fri lægning: tom plads → bunden (op ad de andre brikker), oven på brikker → halvtransparent lag.
- I minusstykker bliver brikker, der lægges ovenpå, skraverede ("trukket fra"), indtil minusbrøken er lagt. Derefter bliver de halvtransparente.
- Lægger eleven brikkerne mærkeligt, bliver brikken liggende, og en besked popper op, fx:
  - plusbrøken lagt oven på den første brøk i stedet for ved siden af
  - brikker ovenpå, der stikker uden for grundbrikkerne
  - for meget i bunden
  - minusbrøken lagt før hele den første brøk, eller for meget trukket fra
  - brikker lagt på den del, der er trukket fra
  - forkert slags brikker ovenpå (når nævneren er givet) eller flere slags på én gang
- "Ryd cirklen" tømmer cirklen. Den ryddes også ved ny opgave.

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
