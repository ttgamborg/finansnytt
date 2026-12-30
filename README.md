# Finansnytt

Finansnytt er en statisk nettside som viser nordiske aksjeindekser på
[finansnytt.nrdn.no](https://finansnytt.nrdn.no). Prosjektet brukes også som en
praktisk læringsarena for Git, GitHub Copilot, GitHub Actions og automatisert
datainnhenting.

## Indekser

Nettsiden viser OSEBX, OMX Stockholm 30, OMX Copenhagen 25, OMX Helsinki 25 og
OMX Nordic 40. Den bruker sist tilgjengelige verdier dersom en datakilde
midlertidig ikke oppdateres.

## Data og automatisering

`index.html` viser dataene fra `data.json`. Skriptet
`scripts/hent-tall.mjs` henter indeksverdier fra Nordnet og Investing.com.
GitHub Actions-workflowen `.github/workflows/oppdater-tall.yml` planlegger
innhentingen og støtter manuell kjøring.

Nettsiden publiseres via GitHub Pages fra grenen som er konfigurert i
repository-innstillingene. Repository: [ttgamborg/finansnytt](https://github.com/ttgamborg/finansnytt).

## Lokal utvikling

Prosjektet bruker Node.js 22 i GitHub Actions. Installer avhengighetene og kjør
offline-testene slik:

```powershell
npm install
npm test
```

`npm run hent-tall` kontakter ekte markedsdatakilder og kan skrive til
`data.json`. Ikke bruk kommandoen som en test eller uten uttrykkelig godkjenning.

## Prosjektdokumentasjon

- [AGENTS.md](./AGENTS.md) beskriver prosjektregler og instruksjoner for AI-agenter.
- [docs/STATUS.md](./docs/STATUS.md) oppsummerer siste kjente status og neste steg.
