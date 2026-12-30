# Finansnytt

Finansnytt er en statisk nettside som viser nordiske aksjeindekser på [finansnytt.nrdn.no](https://finansnytt.nrdn.no). Prosjektet brukes også som en praktisk læringsarena for å forstå Git, GitHub Copilot, GitHub Actions og automatisert datainnhenting.

## For mennesker

### Formål

Nettsiden viser:

- OSEBX
- OMX Stockholm 30
- OMX Copenhagen 25
- OMX Helsinki 25
- OMX Nordic 40

Innhentingen kjører automatisk i åpningstidene på børsene i Oslo, Stockholm, København og Helsingfors. Nettsiden skal fortsatt fungere med eksisterende verdier dersom én eller flere kilder midlertidig ikke oppdateres.

### Viktige prosjektregler

- Ikke endre eksisterende nettsidedesign uten uttrykkelig godkjenning.
- Ikke endre `data.json` manuelt eller test ved å kjøre ekte markedsinnhenting uten godkjenning.
- Ikke bytt datakilde uten godkjenning.
- Ikke legg til nye avhengigheter uten godkjenning.
- Ikke opprett commit eller push uten godkjenning i hver arbeidsøkt.
- Ikke aktiver automatisk godkjenning av handlinger.
- Behold `main` som stabil publikasjongren.
- Gjennomfør kodearbeid i en navngitt arbeidsgren.

### Viktige filer

- `index.html`: Nettsidens HTML, stil og datavisering.
- `data.json`: Publisert markedsdata og siste kjøringens kildefeil.
- `scripts/hent-tall.mjs`: Henter, tolker og skriver indekstdata.
- `.github/workflows/oppdater-tall.yml`: Planlagt og manuell GitHub Actions-innhenting.
- `package.json`: Prosjektets Node.js-kommandoer og Playwright-avhengighet.
- `README.md`: Prosjektkontekst som skal gjøre overleveringer og nye AI-sesjoner enklere.

### Lokal kjøring

Installer avhengigheter:

```powershell
npm install
```

Kjør innhentingsskriptet:

```powershell
npm run hent-tall
```

Dette kan kontakte ekte markedsdatakilder og skal derfor ikke brukes uten godkjenning. Ingen markedsinnhenting skal gjennomføres som del av analysering eller syntaksvalidering.

### Git og publisering

Standard arbeidsflyt:

1. Kontroller `git status --short --branch`.
2. Arbeid i en egen gren fra siste `origin/main`.
3. Ikke endre `main`.
4. Vis og forklar endringene før commit eller push.
5. Publiser først når brukeren har godkjent det.

GitHub-repositoriet er `ttgamborg/finansnytt`. Nettsiden publiseres fra repository-grenen som er konfigurert i GitHub Pages.

## AI-kontekst

Denne seksjonen skal gi en ny AI-samtale nok prosjektkunnskap til å fortsette arbeid trygt, uten å anta at tidligere samtalehistorikk eksisterer.

### Mål og prinsipper

- Hovedmålet er å forbedre automatisert og pålitelig innhenting.
- Prioriter feilrobusthet, observabilitet og reversibel drift.
- Behold enkelt og statisk nettsidedesign.
- Behandle `data.json` som produksjonsartefakt, aldri som tilfeldig testdata.
- Bevar eksisterende verdier ved delvise kildefeil.
- Avslutt hele kjøringen uten filskriving dersom alle kilder feiler.
- Dokumenter faktiske funn og skill dem fra forslag eller hypoteser.

### Autoritative brukerønsker

- Brukeren ønsker stegvis samarbeid og forklaringer før og under endringer.
- Mindre endringer kan implementeres etter eksplisitt godkjenning.
- Større eller uavklarte endringer krever godkjenning før implementering.
- Ikke bytt datakilde uten godkjenning.
- Ikke installer nye avhengigheter uten godkjenning.
- Ikke opprett commit eller push uten godkjenning.
- Ikke endre `main`.
- Ikke endre eksisterende `data.json` under analysering eller test.
- Ikke aktiver automatisk godkjenning av handlinger.
- Ikke kjør ekte markedsinnhenting uten godkjenning.
- Ikke implementer nettsidedesignendringer uten godkjenning.

### Automatiseringsarkitektur

GitHub Actions bruker Playwright og Chromium for å lese synlige nettverdier fra Nordnet og Investing.com. Skriptet beholder tidligere verdier for indekser som feiler, mens `sisteFeil` brukes av nettsiden til å markere indeksene. `oppdatert` er den globale innhentingskjøringens tidsstempel.

Alle kjøringer i planen skal:

1. Lage en ny browserkontekst eller side per kilde.
2. Vente på rendret eller tilgjengelig kildeverdi.
3. Tolke og validere tallformatet.
4. Isolere kildefeil fra andre indekser.
5. Skrive eksisterende `data.json` kun dersom minst én kilde er vellykket.
6. Rapportere vellykkede og feilede indekser tydelig.

### Tidssone og planlegging

GitHub Actions cron fungerer i UTC. Bruk bredde i cronvinduet og kontroller deretter faktisk norsk åpningstid i skriptet med `Europe/Oslo`. Ikke implementer en fast ±1 eller ±2-timeforskyvning, siden den må justeres ved overgang mellom sommer- og vintertid. `workflow_dispatch` skal ikke forstyres av tidspunktkontrollen.

### Kildekjent informasjon

- OSEBX hentes fra Nordnets norske markedsoversikt.
- OMXS30 hentes fra Nordnets svenske markedsoversikt.
- OMXC25 hentes fra Nordnets danske markedsoversikt.
- OMXH25 hentes fra Nordnets finske markedsoversikt.
- OMX Nordic 40 hentes foreløpig fra Investing.com.
- Investing.com har hatt timeout- og kildeblokkeringsrisiko i GitHub Actions.
- Behold Investing.com som datakilde frem til eksplisitt godkjent kildebytte.

### Før en ny AI-sesjon gjør endringer

1. Les denne README-seksjonen.
2. Kontroller `git status --short --branch`.
3. Verifiser aktiv gren og at `main` ikke er berørt.
4. Les de aktuelle filene og identifiser den kontrollerende koden.
5. Forklar lokal hypotes og avgrens minst mulig endring.
6. Ikke kjør `node scripts/hent-tall.mjs` eller workflowinnhenting uten godkjenning.
7. Valider syntaks/tester uten ekte markedsdata når det er mulig.
8. Vis diff og vent på godkjenning før commit, push eller publisering når brukeren har bedt om det.

### Gjeldende arbeidsgren

Når denne teksten ble opprettet, skulle arbeidsgrenen være `automatisering`, basert på `origin/main` ved merge-commit `fef9653` for PR #1. Etter denne grenen er publisert eller endret, oppdater denne teksten og legg til den relevante PR-, commit- eller statusinformasjonen.
