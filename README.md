# MarSoft — dezvoltare locală

Director permanent: `C:\SITE_MARSOFT`. Proiectul existent este păstrat. Site-ul public nu a fost modificat și nu există publicare automată.

## Rulare

```powershell
npm.cmd install
$env:ASTRO_TELEMETRY_DISABLED='1'
npm.cmd run dev
```

Server exclusiv local, `127.0.0.1:4321`. Pagini principale:

- `/ro/` și `/en/` — homepage, Apps, Studio și Contact.
- `/{lang}/apps/{id}/` — paginile individuale ale celor zece aplicații.
- `/{lang}/apps/{id}/privacy/` — politici individuale RO/EN, bazate pe funcțiile și serviciile aplicațiilor.
- `/{lang}/contact/`, `/privacy/`, `/terms/`, `/data-rights/`. Vechea adresă `/support/` redirecționează către contact.

`npm.cmd run build` generează `dist/`. `npm.cmd run preview` servește build-ul local și integrează aceeași rută SMTP. Formularul necesită runtime Node și configurație SMTP; un hosting exclusiv static nu furnizează trimiterea mesajelor.

## Regula vizuală permanentă

Nicio reprezentare de telefon, smartphone, carcasă sau dispozitiv, inclusiv în materiale promoționale, imagini de fundal ori galerii. Cele două referințe PNG originale din rădăcină sunt intacte; nu sunt servite ca machetă de site.

Interfața păstrează culorile, titlurile mari, alternanța text–imagine și identitatea MarSoft. Componentele de dispozitive și numerotarea decorativă au fost eliminate. Studio este editorial, fără oval colorat sau cifre decorative. Contact are adresa reală și destinații pentru asistență și parteneriate. Headerul sticky, ancorele, tranzițiile între secțiuni și footerul comun sunt păstrate pe toate paginile.

`public/editorial/` conține selecția verificată fără dispozitive: imagini originale din proiectele aplicațiilor și cinci ilustrații editoriale generate pentru domeniile sănătate/familie, timp, muzică, memorie și scanare. Acestea nu sunt capturi ale aplicațiilor. Proveniență: `public/editorial/sources.json`. Iconițele provin din proiecte și Google Play. Nu este inventată o pictogramă MemoriAI; produsul folosește numele său și imagine de domeniu.

Materialele promoționale respinse sunt arhivate în `artifacts/archive-device-assets/`, în afara directorului public. Galeriile folosesc exclusiv lista explicită din `src/data/visuals.ts`. `tools/collect-brand-assets.mjs` importă acum numai pictograme oficiale. Nu reintroduce materiale cu dispozitive.

## Contact și SMTP

Adresa verificată: `marsoft.office@gmail.com`. Formularul oferă subiect și selecție de aplicație, asistență, parteneriate și confidențialitate. Solicitările reale privind datele folosesc același contact; nu există formular separat de ștergere a unor conturi fictive. Datele nu sunt salvate într-o bază de date; când este configurat, serverul le transmite prin SMTP.

Copiază `.env.example` în `.env` și completează local `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. Nu include credențiale în Git sau în chat. Repornește serverul după configurare. Fără acestea, formularul indică lipsa configurării și oferă alternativa reală prin aplicația de e-mail. Nu raportează mesaje trimise în mod fictiv.

## Politici și URL-uri existente

Auditul a găsit URL-uri Google Play comune care duc în prezent la o politică AI Memory Search, inclusiv pentru alte produse. Linkurile exacte sunt păstrate; nu sunt înlocuite prin presupuneri. Documentele istorice sunt păstrate intern și nu sunt afișate vizitatorilor. Politicile individuale au fost rescrise după verificarea codului fiecărui produs, în RO/EN, în `src/data/privacy-content.ts`.

Situația fiecărei aplicații, diferențele de versiune și datele care mai trebuie confirmate sunt în `LEGAL_REVIEW.md`. Textele website-ului descriu comportamentul implementat; nu reprezintă o certificare juridică. Nu s-au inventat adrese, identități juridice sau practici de prelucrare.

## Verificări

```powershell
node tests/contact-api.mjs
node tests/browser-check.mjs
node tests/route-integrity.mjs
```

- Browser: Chrome instalat, profil separat, RO/EN, zece produse și galerii, ancore, header sticky, opt dimensiuni între 320 și 1920 px, pagini individuale, footer, formular comun și politicile individuale de gestionare a datelor.
- SMTP: server local de captură, fără e-mail extern; validare, origine, limitare, selecția aplicației, confirmare și idempotență.
- Build: existența destinațiilor locale și ancorelor, footer comun, verificarea listei de resurse publice.

Capturi și rezultate actuale: `artifacts/device-free-review/`. Directoarele `redesign`, `layout-before` și `layout-after` sunt istorice și pot conține capturi ale versiunilor respinse.

Proiectul inițial nu avea istoric Git propriu. Detaliile transferului sunt în `TRANSFER.md`.
