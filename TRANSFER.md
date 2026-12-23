# Transfer — 23 decembrie 2026

Sursă: `C:\Users\mstupu\ANDROID_PROJECTS\CALENDAR_ORTODOX\prototypes\marsoft-homepage`.

Destinație permanentă: `C:\SITE_MARSOFT`, cu `package.json` direct în rădăcină.

Au fost copiate toate cele 11.649 de fișiere existente (181,07 MiB), inclusiv fișierele ascunse, sursele, resursele, animațiile, configurațiile, referințele, testele și capturile. Verificarea SHA-256 de după copiere a confirmat identitatea celor 75 de fișiere ale proiectului din afara `node_modules`. Cele două imagini preexistente din rădăcina destinației au fost păstrate:

- `a_clean_white_background_logo_the_word_marsoft.png`: `5E7B396FE05C6AFC33A392CED63DF0571A3CC4233AA59141F61592AEB28BEE92`
- `a_refined_hero_webpage_design_on_a_white_backgroun.png`: `5AB2102AE0C21171B8AAC1E29F9F3B214872D72AFC6B9D06977C7BBAA3DFF0A4`

Directorul sursă nu conținea `.git` și nu avea fișiere urmărite sau commituri în repository-ul părinte. Nu există istoric Git al acestui proiect de transferat.

Dependențele au fost reinstalate cu `npm.cmd install --no-audit --no-fund`, folosind cache-ul npm existent (192 de pachete). Încercarea inițială de `npm ci` cu un cache nou a eșuat deoarece mediul impune modul offline. Nu s-au schimbat versiunile solicitate.

`npm.cmd run build` a reușit: trei pagini statice în `dist`. Există un avertisment de dimensiune pentru un bundle de peste 500 kB. Serverul Astro a fost pornit cu rădăcina în destinație, exclusiv pe `127.0.0.1:4321`; loguri: `dev-server.log` și `dev-server.error.log`.

Reluarea testului browser existent a fost blocată de mediu la lansarea Chrome (`spawn EPERM`); nu reprezintă o validare nouă a animațiilor. Rezultatele browser din ziua implementării au fost transferate și păstrate.

Documentația și instrucțiunile locale au fost actualizate pentru noua rădăcină; sursele aplicației nu au fost rescrise. Nu s-a modificat și nu s-a publicat nimic pe `marsoft.ro`.

Limită: copia veche rămâne la sursă deoarece permisiunile sesiunii permit scrierea numai în destinație. Transferul și activarea noii rădăcini sunt realizate; ștergerea sursei nu a fost executată.
