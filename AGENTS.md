# Instruksjoner for AI-agenter

Bruk dette dokumentet som prosjektspesifikke arbeidsregler. README.md beskriver
prosjektet for mennesker, mens docs/STATUS.md er en datert overlevering av
gjeldende status. Kontroller alltid den faktiske arbeidsgrenen, arbeidsområdet
og koden; ikke behandle tidligere samtaler eller statusnotatet som fasit.

## Før du starter

1. Les README.md og docs/STATUS.md.
2. Kjør `git status --short --branch` og kontroller hvilken gren du står på.
3. Les de aktuelle filene før du foreslår eller gjør endringer.
4. Skill mellom bekreftede funn, antakelser og forslag.

## Arbeidsform

- Svar på norsk som standard, og forklar kort hva som skal endres og hvorfor.
- For tydelige, lavrisiko og reversible oppgaver: gjennomfør endringen og
  relevant validering uten å stoppe for godkjenning ved hvert trinn.
- Avklar før implementering når omfanget er uklart eller valget påvirker
  produktatferd, data eller brukeropplevelse vesentlig.
- Behold etablert design. Små tekst-, feil- og tilgjengelighetsforbedringer
  innenfor eksisterende uttrykk er greit når de er innenfor oppgaven; avklar
  større redesign eller nye brukeropplevelser.
- Prosjektets mål er pålitelig innhenting, tydelig feilsynlighet og enkel,
  reversibel drift. Behold nettsiden statisk og designet enkelt.

## Prosjektoversikt

- `index.html` er den statiske nettsiden og leser `data.json`.
- `data.json` er publiserte markedsdata, ikke en testfil.
- `scripts/hent-tall.mjs` henter fem indeksverdier fra Nordnet og Investing.com.
- `.github/workflows/oppdater-tall.yml` kjører innhenting i GitHub Actions.
- `tests/visning.test.mjs` tester nettsidens innebygde JavaScript uten
  markedsinnhenting.
- `package.json` inneholder Node.js-kommandoer og Playwright-avhengigheten.

Nordnet brukes for OSEBX, OMX Stockholm 30, OMX Copenhagen 25 og OMX Helsinki
25. OMX Nordic 40 hentes fra Investing.com, som tidligere har hatt timeout- og
blokkeringsproblemer i GitHub Actions. Ikke bytt kilde uten godkjenning.

Når enkelte kilder feiler, beholder skriptet de tidligere indeksverdiene og
rapporterer feilene i `sisteFeil`. Det skriver ikke `data.json` dersom alle
kildene feiler. Planlagte GitHub Actions-kjøringer bruker UTC i cron og
kontrollerer deretter norsk åpningstid med `Europe/Oslo`. Manuelle
`workflow_dispatch`-kjøringer skal ikke stoppes av denne tidskontrollen.

## Sikkerhet og endringsgrenser

- Ikke kjør `npm run hent-tall`, `node scripts/hent-tall.mjs` eller en manuell
  innhentings-workflow uten uttrykkelig godkjenning. Dette kontakter ekte
  markedsdatakilder og kan endre `data.json`.
- Ikke endre `data.json` manuelt som del av analyse eller testing.
- Ikke bytt datakilde, legg til avhengigheter eller endre GitHub Actions-
  tillatelser eller hemmeligheter uten uttrykkelig godkjenning.
- Bruk en egen navngitt arbeidsgren fra oppdatert `origin/main`. Ikke endre
  `main` med mindre brukeren uttrykkelig ber om det.
- Commit, push eller publiser bare når brukeren uttrykkelig ber om det eller
  godkjenner det. En tydelig bestilling om commit/push/publisering er
  godkjenning; ikke be om den samme bekreftelsen på nytt. «Jobb direkte i main»
  alene betyr ikke nødvendigvis at endringene skal pushes.
- Ikke aktiver automatisk godkjenning av handlinger.
- Bevar sist tilgjengelige verdier når bare enkelte kilder feiler. Dersom alle
  kildene feiler, skal innhentingen ikke skrive en ny datafil.
- Hold endringer små og målrettede, og følg eksisterende mønstre.

## Validering og avslutning

- Bruk `npm test` for offline-testene (`npm.cmd test` i PowerShell på Windows).
- Bruk relevante syntakssjekker når skript endres. Ikke bruk live
  markedsinnhenting som validering.
- Kjør `git diff --check` og gjennomgå `git diff` før du oppsummerer.
- Forklar hva som ble endret og hvilke kontroller som ble kjørt. Vær tydelig på
  om GitHub Actions eller publisering faktisk er verifisert.
- Oppdater docs/STATUS.md ved avslutning av en vesentlig arbeidsøkt. Ta med dato,
  fullførte oppgaver, verifisering og konkrete neste steg. Ikke oppdater filen
  for hver samtaletur.
