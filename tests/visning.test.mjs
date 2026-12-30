import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const scriptMatch = html.match(/<script>\s*([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, "Fant ikke sidens innebygde JavaScript");

const script = scriptMatch[1].replace(
  /\s*hentOgVisTall\(\);\s*setInterval\(hentOgVisTall, AUTO_OPPDATER_MS\);\s*$/,
  "\n  globalThis.testHentOgVisTall = hentOgVisTall;\n"
);
assert.notEqual(script, scriptMatch[1], "Fant ikke sidens automatiske oppdateringskall");

const indeksverdier = {
  osebx: { navn: "OSEBX", land: "Norge, Oslo Børs", verdi: "2 100,00", endring: 1.11 },
  omxs30: { navn: "OMXS30", land: "Sverige, Stockholmsbörsen", verdi: "3 300,00", endring: -0.02 },
  omxc25: { navn: "OMXC25", land: "Danmark, København", verdi: "1 900,00", endring: -0.08 },
  omxh25: { navn: "OMXH25", land: "Finland, Helsingfors", verdi: "6 500,00", endring: 0.13 },
  omxn40: { navn: "OMX Nordic 40", land: "Samlet nordisk indeks", verdi: "2 700,00 pts", endring: 0.24 },
};

function lagData({ feil = [], utenTidspunkt = false } = {}) {
  const indekser = Object.fromEntries(
    Object.entries(indeksverdier).map(([key, indeks]) => [
      key,
      {
        ...indeks,
        ...(utenTidspunkt ? {} : { oppdatert: "2026-12-29T10:00:00.000Z" }),
      },
    ])
  );
  return { oppdatert: "2026-12-29T10:00:00.000Z", indekser, sisteFeil: feil };
}

async function vis(data, { henteFeiler = false, forhaandsvisning = {} } = {}) {
  const elementer = new Map();
  const feilLogg = [];
  const hentet = (id) => {
    if (!elementer.has(id)) {
      elementer.set(id, {
        textContent: "",
        className: "",
        attributter: {},
        addEventListener() {},
        setAttribute(navn, verdi) {
          this.attributter[navn] = verdi;
        },
      });
    }
    return elementer.get(id);
  };
  for (const [id, verdi] of Object.entries(forhaandsvisning)) {
    hentet(id).textContent = verdi;
  }

  const dokument = {
    documentElement: { setAttribute() {} },
    getElementById: hentet,
  };
  const kontekst = {
    document: dokument,
    fetch: async () => {
      if (henteFeiler) throw new Error("Nettverksfeil");
      return { ok: true, json: async () => data };
    },
    console: { error: (...argumenter) => feilLogg.push(argumenter), log() {}, warn() {} },
    setInterval() {},
  };

  runInNewContext(script, kontekst);
  await kontekst.testHentOgVisTall();
  return { elementer, feilLogg };
}

test("viser alle fem indekser og formaterer tidspunkt i norsk tid", async () => {
  const { elementer } = await vis(lagData());

  assert.equal(elementer.get("strongest-headline").textContent, "OSEBX");
  assert.equal(elementer.get("weakest-headline").textContent, "OMXC25");
  assert.equal(elementer.get("ring-label").textContent, "3/5");
  for (const id of ["strongest-delta", "weakest-delta", "mid1-delta", "mid2-delta", "hero-delta"]) {
    assert.match(elementer.get(id).textContent, /siden forrige sluttkurs$/);
  }
  assert.match(elementer.get("strongest-meta").textContent, /kl\. 11:00/);
  assert.equal(elementer.get("hero-meta").textContent, "29. des. · kl. 11:00");
  assert.match(elementer.get("strongest-hours").textContent, /09:00–16:20/);
  assert.match(elementer.get("weakest-hours").textContent, /09:00–17:00/);
  assert.match(elementer.get("mid1-hours").textContent, /09:00–17:30/);
  assert.match(elementer.get("mid2-hours").textContent, /09:00–17:30/);
  assert.match(elementer.get("hero-hours").textContent, /09:00–17:30/);
});

test("utelater feilet OMX Nordic 40 fra oppsummeringen, men viser beholdt verdi", async () => {
  const { elementer } = await vis(lagData({ feil: ["omxn40: kildefeil"] }));

  assert.equal(elementer.get("ring-label").textContent, "2/4");
  assert.equal(elementer.get("summary-pct").textContent, "50 %");
  assert.match(elementer.get("hero-meta").textContent, /^⚠️ Siste tilgjengelige verdi/);
  assert.equal(elementer.get("hero-value").textContent, indeksverdier.omxn40.verdi);
});

test("utelater feilet landsindeks fra rangering og telling", async () => {
  const data = lagData({ feil: ["osebx: kildefeil"] });
  data.indekser.osebx.endring = 5;
  data.indekser.omxs30.endring = 2;
  data.indekser.omxc25.endring = -2;
  data.indekser.omxh25.endring = -1;
  const { elementer } = await vis(data);

  assert.equal(elementer.get("strongest-headline").textContent, "OMXS30");
  assert.equal(elementer.get("weakest-headline").textContent, "OMXC25");
  assert.equal(elementer.get("ring-label").textContent, "2/4");
  assert.match(elementer.get("mid2-meta").textContent, /^⚠️ Siste tilgjengelige verdi/);
  assert.match(elementer.get("mid2-hours").textContent, /09:00–16:20/);
});

test("viser beholdte verdier ved flere kildefeil", async () => {
  const { elementer } = await vis(
    lagData({ feil: ["omxs30: kildefeil", "omxc25: kildefeil", "omxn40: kildefeil"] })
  );

  assert.equal(elementer.get("ring-label").textContent, "2/2");
  assert.equal(elementer.get("strongest-headline").textContent, "OSEBX");
  assert.match(elementer.get("hero-meta").textContent, /^⚠️ Siste tilgjengelige verdi/);
  assert.match(elementer.get("mid1-meta").textContent, /^⚠️ Siste tilgjengelige verdi/);
  assert.match(elementer.get("mid2-meta").textContent, /^⚠️ Siste tilgjengelige verdi/);
});

test("viser ukjent tidspunkt når tidspunkt mangler eller er ugyldig", async () => {
  const data = lagData({ utenTidspunkt: true });
  data.indekser.osebx.oppdatert = "ikke-et-tidspunkt";
  const { elementer } = await vis(data);

  for (const id of ["strongest-meta", "weakest-meta", "mid1-meta", "mid2-meta", "hero-meta"]) {
    assert.equal(elementer.get(id).textContent, "Oppdateringstid ukjent");
  }
});

test("fungerer med gammel datastruktur uten tidspunkt per indeks", async () => {
  const gammelData = lagData();
  for (const indeks of Object.values(gammelData.indekser)) delete indeks.oppdatert;
  const { elementer } = await vis(gammelData);

  assert.equal(elementer.get("strongest-headline").textContent, "OSEBX");
  assert.equal(elementer.get("strongest-meta").textContent, "Oppdateringstid ukjent");
  assert.match(elementer.get("subtitle").textContent, /29\. desember.*kl\. 11:00/);
});

test("beholder eksisterende visning hvis data.json ikke kan lastes", async () => {
  const { elementer, feilLogg } = await vis(null, {
    henteFeiler: true,
    forhaandsvisning: {
      "strongest-headline": "Forrige indeks",
      subtitle: "Forrige status",
    },
  });

  assert.equal(elementer.get("strongest-headline").textContent, "Forrige indeks");
  assert.equal(elementer.get("subtitle").textContent, "Forrige status");
  assert.equal(feilLogg.length, 1);
});
