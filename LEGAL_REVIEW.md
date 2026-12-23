# Audit intern: confidențialitate și contact — 23 decembrie 2026

Acest document este pentru mentenanță; nu este afișat în paginile site-ului. Nu s-au modificat aplicațiile Android, configurațiile Google Play sau politicile de pe gazdele externe.

## Metodă și rezultat

Au fost confruntate politicile existente cu dependențele Gradle, manifestele și apelurile efective din cele zece proiecte aflate în `C:\Users\mstupu\ANDROID_PROJECTS`. Prezența unui SDK sau a unei permisiuni nu a fost tratată singură ca dovadă a unui flux de date. Politicile publice vechi conțin nepotriviri; nu sunt reproduse vizitatorilor ca și cum ar descrie codul actual.

Niciunul dintre produsele auditate nu oferă în codul verificat crearea unui cont personal MarSoft online. Profilurile locale și autentificarea anonimă Firebase a instalării sunt descrise distinct. Formularul și pagina generică de ștergere a contului au fost eliminate. Gestionarea locală și solicitările pentru date tehnice administrate de MarSoft rămân explicate în fiecare politică, prin contactul comun.

## Verificarea individuală

| Produs / proiect | Date locale și servicii efective | Repere din cod |
|---|---|---|
| VitaGuard / VitaGuard | Bază medicală locală criptată, profiluri și contacte locale, import Health Connect/Samsung Health, exporturi gestionate separat. AdMob/UMP; varianta push activată folosește FCM, identificare anonimă și confirmări de anunțuri în Firebase. ML Kit procesează intrările pe dispozitiv, cu metrici tehnice ale furnizorului. Fără Firebase Analytics. | `app/build.gradle.kts`, `gradle.properties` (`vgPush=true`), manifest, `app/src/pushEnabled/.../DeveloperPush.java`, `AnnouncementReceiptWorker.java`, `docs/VITAGUARD_AI.md`. `profile/PairingClient.java` returnează endpoint nul în versiunea nedebug: transportul Cloudflare experimental NU este atribuit versiunii publice. |
| TimeGuard / TimeGuard | Istoric de utilizare, limite, programe și PIN protejat local. AdMob/UMP; Firebase Analytics dezactivat implicit, activat prin acord separat. Web Shield compară local domenii din câmpuri de adresă compatibile. Previzualizarea Alert nu trimite SMS. | Gradle, manifest, `TimeGuardAnalytics.java`, Web Shield și codul AlertPreview. |
| Radio Style / Radio_stil | Nume de afișare, favorite și posturi adăugate în SharedPreferences/SQLite. Serverele streamurilor primesc date de conexiune. AdMob, Firebase Analytics, FCM/In-App Messaging, Google Play Billing. Dependențele Auth/Firestore nu justifică inventarea unui cont. | Gradle, `MainActivity.java`, `DatabaseHelper.java`, `Activity/services/MyFirebaseInstanceIDService.java`. |
| Calendar Ortodox / CALENDAR_ORTODOX | Preferințe și anunțuri locale; AdMob/UMP, Firebase Analytics, FCM, identificare anonimă/Realtime Database pentru confirmări, conținut zilnic comun Firebase. | Gradle, manifest, `push/AnnouncementReceiptWorker.java`, accesul Firebase la conținut zilnic în MainActivity. |
| 100 de Povești Minunate / BibliaCopii | Favorite, progres, quiz și statistici de lectură locale. AdMob/UMP. NU există dependențe Firebase. | Gradle, `ReadingAnalyticsManager.java` (SharedPreferences, nu Firebase), `FavoriteManager.java`, `QuizGameActivity.java`. |
| Cuvânt Ortodox / CUVANT_ORTODOX_2 | Notițe, semne de carte, favorite și poziții locale. AdMob/UMP, conținut comun Firebase, FCM și confirmări anonime. ML Kit language identification. Fără Firebase Analytics. | Gradle, `DailyContentRepository.java`, `MarSoftPush.java`, `AnnouncementReceiptWorker.java`, repository-urile de lectură. |
| Calendar Ortodox Simplu / CalendarOrtodoxSimplu | Calendar/căutare locală, preferințe, inbox și widget. Codul curent are Firebase Analytics, FCM, Auth anonim și Realtime Database pentru confirmări. AdMob/UMP. Android backup poate restaura preferințe. | Gradle, manifest, `AnnouncementReceiptWorker.java`. Vechea politică din 26 noiembrie care nega Firebase nu descrie codul actual. |
| MemoriAI / AIMemorySearch | Index și AI locale, Room, OCR/language/translate ML Kit, descărcări de modele prin AiPackageDownloader. Fără Firebase, AdMob sau funcții Gmail/OAuth în codul curent. Documentele originale nu sunt șterse prin eliminarea indexului. | `app/build.gradle.kts`, manifest, `ai/AiPackageDownloader.java`, căutări în sursele active. Politica publică veche AI Memory Search nu este atribuită versiunii curente. |
| QR & Barcode Scanner / QRCODE_MAR | Camera/imagini alese și coduri salvate în SQLite local; date de contact introduse în coduri, fără cont online. ML Kit barcode, AdMob, Firebase Analytics, FCM. Deschiderea/distribuirea codului implică destinatarul ales. | Gradle, manifest, baza `QRCODE.db` (`data1`, `data2`, `INFO`, `code_type`), apelurile scanare/salvare. |
| Sleep Tight Baby / Lullaby | Preferințe și înregistrări audio locale realizate cu microfonul după permisiune. Fișierele pot fi în spațiu partajat și necesită eliminare separată. AdMob, FCM/In-App Messaging și Play Billing. Fără cont al copilului și fără încărcare automată a înregistrărilor pe server MarSoft. | Gradle, manifest, `MainActivity.java` (`startRecording`, MediaRecorder), `AudioRecordTest` și gestionarea fișierelor audio. |

Politicile RO/EN sunt în `src/data/privacy-content.ts`. Interfața nu afișează stări interne, avertizări de revizuire, documente istorice sau formulări de implementare provizorie. Designul nu a fost schimbat.

## URL-uri și surse

Adresele existente Google Play sunt păstrate exact în `src/data/legal.ts`. Gazdele și documentele externe nu au fost modificate. Istoricul politicilor este în `references/privacy-policy-history.json`; capturile de audit sunt în directorul ignorat `artifacts/legal-audit`. Aliasurile locale TimeGuard, Privacy_Policy, MarSoft/Privacy_Policy, privacy-policy și cele două căi HTML VitaGuard rămân accesibile.

Documentație furnizori verificată:
- https://developers.google.com/admob/android/privacy/play-data-disclosure
- https://firebase.google.com/support/privacy
- https://developers.google.com/ml-kit/terms
- https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en

Identitatea juridică, temeiurile și termenele de păstrare neconfirmate nu au fost inventate. Revizia reflectă codul local auditat, fără a certifica toate versiunile istorice distribuite în Google Play. Informațiile care necesită verificare juridică sau operațională înaintea unei viitoare publicări rămân o sarcină internă, nu text pentru vizitatori.

## Un singur contact

`marsoft.office@gmail.com` este adresa comună, verificată în Google Play și politica VitaGuard. Asistența, parteneriatele și solicitările de confidențialitate folosesc `/{lang}/contact/`, cu selecția aplicației. Vechea pagină support este o redirecționare.

SMTP este implementat și testat cu un server local de captură, fără e-mail extern. Livrarea externă nu este activă fără configurația privată din `.env`; exemplul `.env.example` nu conține credențiale. Vizitatorul vede un mesaj simplu de indisponibilitate și alternativa mailto, fără detalii de configurare. Nu există succes simulat în aplicație.

Serverul validează originea, câmpurile, aplicația, confirmarea și dimensiunea mesajului, limitează frecvența și previne repetarea aceleiași cereri. Folosește TLS pentru SMTP extern. Nu salvează mesajele în baza site-ului și nu le scrie în loguri.