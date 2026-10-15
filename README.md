# VirksomhedsMatch

Refleksionsværktøj til GF2 Tømrer på NEXT Uddannelse København.
Eleven bygger en lærlingeprofil med 8 sliders og ser, hvilken type tømrervirksomhed
(lille / mellemstor / stor) hans eller hendes ønsker passer bedst med.

Ren HTML/CSS/JavaScript – ingen backend, ingen AI, ingen API-nøgler.
Ingen data forlader elevens enhed (svar gemmes kun i browserens localStorage).
Skrifttyper ligger lokalt i `assets/fonts` – der hentes intet fra Google.

## Filer

| Fil | Indhold |
|---|---|
| `index.html` | Sidens struktur (forside, profilbygger, resultat) |
| `style.css` | Design, mobillayout og udskriftslayout |
| `script.js` | Applogik, radargraf, matchmotor, personlig forklaring |
| `match-config.js` | **Alt fagligt indhold** – spørgsmål, ⓘ-tekster, virksomhedsprofiler, vægte |
| `assets/` | NEXT-logo og skrifttyper |

## Redigér matchmodellen

Åbn `match-config.js`. Skalaen er 0 (venstre pol) til 100 (højre pol).

- **Spørgsmål og ⓘ-forklaringer:** `dimensions` → `question`, `left.info`, `right.info`
- **Virksomhedsprofiler:** `companyTypes` → `profile` angiver det typiske interval pr. skala, fx `stoerrelse: [0, 35]`
- **Vægte:** `weight` – 1 er normal, 1.5 vægter mere
- **Hvor skarp beregningen er:** `scoring.falloff` (lavere tal = skarpere)

Beregning: Inden for intervallet = 100 % på den skala. Uden for falder det lineært til 0 % over
`falloff` point. Vægtet gennemsnit af de 8 skalaer = vejledende match. Hver type beregnes for sig.

## Test lokalt

Dobbeltklik på `index.html`, eller kør en lille server i mappen:

```
python3 -m http.server 8000
```

og åbn http://localhost:8000. Test også på mobil (Chrome DevTools → enhedsvisning).

## Udgiv på GitHub Pages

1. Opret et nyt offentligt repository på github.com, fx `virksomhedsmatch`.
2. Upload alle filer og mappen `assets` (Add file → Upload files) til roden af repoet.
3. Gå til **Settings → Pages**. Under *Source* vælg **Deploy from a branch**, branch `main`, mappe `/ (root)`. Gem.
4. Efter ca. 1 minut er appen live på `https://<brugernavn>.github.io/virksomhedsmatch/`.

Ændringer i `match-config.js` udgives ved at uploade den nye fil – siden opdateres automatisk.
