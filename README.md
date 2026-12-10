# Brøkcirklen

Interaktiv brøkcirkel til 6. klasse, bygget over det fysiske brøkcirkel-sæt (hele, halve, 3-, 4-, 5-, 6-, 8-, 10- og 12-dele i samme farver).

## Cirklen
- Træk brikker fra bakken ind i cirklen – de snapper på plads op ad hinanden.
- Lægger man en brik oven på brikker, der allerede ligger, bliver den halvtransparent, så man kan sammenligne (fx 1/3 + 1/4 med 12-dele ovenpå).
- Træk en brik væk fra cirklen for at fjerne den. "Ryd cirklen" tømmer den.

## Opgaver
Fire kategorier: **Forlæng, Forkort, Plus, Minus** – 20 tilfældigt genererede opgaver i hver:

| Opgave | Del |
|---|---|
| 1–5 | Nævneren/fællesnævneren er givet |
| 6–10 | Find selv nævneren (forkort: forkort mest muligt) |
| 11–15 | Stigende sværhedsgrad (bl.a. tre brøker) |
| 16–20 | Papirmode – cirklen er skjult, og der bruges nævnere uden for sættet |

- Plus/minus giver altid et resultat mellem 0 og 1.
- Alle lige store brøker godkendes som svar; bagefter vises den forkortede form.
- Efter 2 forkerte forsøg kan eleven få vist svaret.
- Cirklen ryddes automatisk ved ny opgave.

## Udvikling
```
npm install
npm run dev
```
Vercel bygger automatisk med `npm run build` (Vite, output i `dist`).
