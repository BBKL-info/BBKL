# BBKL – webapp med automatisk opdatering

Appen kan ikke ændres inde i selve appen. Alle tal kommer fra filen `data.json` i dette GitHub-repository.

- **Stilling og kampe** for BBKL 1 og BBKL 2 (6-mands), 4-mands og ungdom hentes automatisk fra Bowlingportalen omkring kl. 6 og kl. 21 dansk tid af arbejdsgangen `.github/workflows/update.yml`.
- **Snitlisten** (alle klubbens spillere) hentes på samme måde og vises på BBKL 1 og BBKL 2.
- **Træningstid og nyheder** rettes direkte i `data.json` på GitHub (se nedenfor).

## Sådan retter du træningstider, nyheder og link til hjemmesiden
De felter, du selv retter, står øverst i `data.json`: `nyheder`, `traeningstider`, `hjemmeside`, `afbudsnummer` og `afbudstekst`. Alt under dem opdateres automatisk af programmet, så du kan lade det være.

1. Åbn repositoryet på github.com og klik på filen `data.json`.
2. Klik på blyanten (Edit this file) øverst til højre.
3. **Træningstider:** find `"traeningstider"`. Hver tid er et par med hold og tekst, fx `["Ungdom", "Onsdag 18:00–18:55"]`. Ret teksten inde i anførselstegnene.
4. **Nyheder:** find `"nyheder": [ ... ]`. Hver nyhed er en tekst i anførselstegn, adskilt med komma. Eksempel: `"nyheder": ["Generalforsamling 15. januar kl. 19:00", "Nye medlemmer er velkomne"]`. Skriv `"nyheder": []`, hvis der ingen nyheder er.
5. **Hjemmeside:** find `"hjemmeside"`. Det er adressen bag den røde knap på Overblik. Skriv `""` for at skjule knappen.
6. **Meld afbud:** knappen under træningstiderne åbner Beskeder med teksten fra `"afbudstekst"`. Skriv et telefonnummer ved `"afbudsnummer"`, fx `"+4512345678"`, hvis beskeden skal gå direkte til en bestemt person. Står der `""`, vælger man selv modtageren.
7. Klik **Commit changes** og derefter **Commit changes** igen. Efter få minutter er det ændret i appen hos alle.

Pas på, at anførselstegn og kommaer er på plads, ellers kan filen ikke læses. Er du i tvivl, kan du tjekke teksten på jsonlint.com, før du gemmer. Programmet, der henter tal fra Bowlingportalen, rører ikke ved disse felter.

## Banelodtrækning
Dobbelttryk på kortet med træningsinfo på Overblik åbner banelodtrækningen (filen `lodtraekning.html`). Knappen "Tilbage til BBKL" øverst fører tilbage til appen. Navne og baner gemmes kun på den enkelte telefon.

## Test af automatisk opdatering
Gå til fanen Actions, vælg Opdater data og tryk Run workflow. Et grønt flueben betyder, at det virker.

## Gode ting at vide
- Er snitlisten tom (fx i starten af en ny periode), beholder appen den forrige periodes liste. Perioden står under listen.
- Ændrer Bowlingportalen sin opbygning, eller blokerer den henvisningerne, bliver tallene stående, og Actions viser en fejl. Appen går ikke i stykker.
- Når sæsonen slutter, skal linkene i `scripts/update.mjs` (sæson og puljenummer) rettes til den nye sæson.
- GitHub kan slå planlagte kørsler fra efter 60 dage uden aktivitet. Tryk Run workflow for at starte dem igen.
