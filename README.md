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
- Kun i frit værksted: ekstra brikker, der ikke findes i sættet (7-, 9-, 11- og 13-20-dele).
- Vinkler regnes eksakt i heltal (cirklen er delt i 232.792.560 enheder = mindste fælles multiplum af 1-20).

## Opgaver
Fire kategorier. Klik på en kategori for at vælge en delsektion (5 opgaver), alle 20 opgaver eller udfordringen.

**Forlæng og forkort** – altid til en kendt nævner:
| Del | Indhold |
|---|---|
| 1 | Tæller 1 (fx 1/3 → 12-dele) |
| 2 | Tæller større end 1 (fx 5/6 → 12-dele) |
| 3 | Større spring og to trin (fx 8/12 = □/6 = □/3) |
| 4 | Papir – uden cirkel, men med nævnere fra brøkcirklen |

**Plus og minus**:
| Del | Indhold |
|---|---|
| 1 | Fællesnævneren er givet |
| 2 | Find selv fællesnævneren |
| 3 | Sværere (bl.a. tre brøker) |
| 4 | Papir – uden cirkel, men med nævnere fra brøkcirklen |

**Udfordring** (én pr. kategori): 5 svære papiropgaver med nævnere uden for brøkcirklen (fx 7, 9, 15, 24). Tæller ikke med i fremskridtet.

- Plus/minus giver altid et resultat mellem 0 og 1. Alle lige store brøker godkendes som svar.
- Efter 2 forkerte forsøg kan eleven få vist svaret.
- Efter en runde kan hver delsektion tages igen med "Tag igen".

## Fremskridt
- Forsiden viser for hver kategori og delsektion det bedste resultat (grøn = rigtig i første forsøg, rød = forkert).
- Et resultat gemmes kun, hvis det er bedre end det tidligere (flere rigtige, eller lige mange rigtige og flere opgaver lavet).
- Fremskridtet gemmes i browseren på den enkelte enhed (localStorage). "Nulstil fremskridt" findes på kategorisiden.

## Udvikling
```
npm install
npm run dev
```
Vercel bygger automatisk med `npm run build` (Vite, output i `dist`).
