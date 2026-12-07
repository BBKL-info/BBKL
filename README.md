# BBKL – webapp med automatisk opdatering

Appen henter selv stilling, kampprogram for BBKL 1 og BBKL 2 og snitliste fra Bowlingportalen to gange i døgnet (omkring kl. 6 og kl. 21 dansk tid). Træningstid og nyheder rettes stadig i appen under Opdater.

## Opsætning (gratis, kun GitHub)
1. Opret en konto på github.com og et nyt **Public** repository, fx `bbkl`.
2. Vælg Add file > Upload files. Træk disse filer og mapper ind og tryk Commit: `index.html`, `data.json`, `manifest.webmanifest`, `sw.js`, `README.md`, mapperne `icons` og `scripts`.
3. Vælg Add file > Create new file. Skriv `.github/workflows/update.yml` i navnefeltet (skråstregerne laver mapperne), åbn filen `update.yml` fra zip-filen, kopiér hele indholdet over og tryk Commit.
4. Gå til Settings > Pages. Vælg Deploy from a branch, branch `main`, mappen `/ (root)`, og tryk Save. Efter få minutter ligger appen på `https://DITBRUGERNAVN.github.io/bbkl/`.
5. Gå til Settings > Actions > General > Workflow permissions og vælg Read and write permissions, hvis du får en fejl om rettigheder.
6. Gå til fanen Actions, vælg Opdater data og tryk Run workflow for at teste. Et grønt flueben betyder, at det virker. `data.json` ændrer sig kun, når der er nye tal.

## Installér på iPhone
Åbn adressen i Safari, tryk på del-ikonet og vælg Føj til hjemmeskærm.

## Gode ting at vide
- Er snitlisten tom (fx i starten af en ny periode), beholder appen den forrige periodes liste. Perioden står under listen.
- Ændrer Bowlingportalen sin opbygning, eller blokerer den henvisningerne, bliver tallene stående, og Actions viser en fejl. Appen går ikke i stykker.
- Når sæsonen slutter, skal linkene i `scripts/update.mjs` (sæson og puljenummer) rettes til den nye sæson.
- GitHub kan slå planlagte kørsler fra efter 60 dage uden aktivitet. Tryk Run workflow for at starte dem igen.
- Vil du blive på Cloudflare, kan du i stedet oprette et Pages-projekt, der forbindes med dette repository. Så udgives hver ændring automatisk.
