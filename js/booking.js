// Demo-bestilling: validerer i nettleseren og sender ingenting.
// Vanlig skript (ikke modul), så siden også virker rett fra disk.
const BOOKING_FELT = ["tjeneste", "frisor", "dato", "tid", "kundenavn", "telefon", "samtykke"];
// Språket følger lang på <html>; alt annet enn "en" gir norsk.
const BOOKING_TEKST = {
  nb: {
    svar: "Dette er en demo — bestillingen sendes ikke",
    tjeneste: "Velg en tjeneste.",
    frisor: "Velg en frisør, eller «Hvem som helst».",
    dato: "Velg en dato.",
    datoPassert: "Datoen har vært. Velg i dag eller en senere dag.",
    tid: "Velg et klokkeslett.",
    tidPassert: "Klokkeslettet har vært. Velg et senere tidspunkt.",
    kundenavn: "Skriv inn navnet ditt.",
    telefon: "Skriv inn telefonnummeret ditt.",
    telefonUgyldig: "Telefonnummeret må ha 8 sifre.",
    samtykke: "Du må samtykke for å prøve bestillingen.",
  },
  en: {
    svar: "This is a demo — the booking is not sent",
    tjeneste: "Choose a service.",
    frisor: "Choose a hairdresser, or “Anyone”.",
    dato: "Choose a date.",
    datoPassert: "That date has passed. Choose today or a later day.",
    tid: "Choose a time.",
    tidPassert: "That time has passed. Choose a later time.",
    kundenavn: "Enter your name.",
    telefon: "Enter your phone number.",
    telefonUgyldig: "The phone number must have 8 digits.",
    samtykke: "You need to give consent to try the booking.",
  },
};

// Lokal dato og tid på formatet til input type="date" og type="time".
function lokalDato(nå) {
  const to = (tall) => String(tall).padStart(2, "0");
  return `${nå.getFullYear()}-${to(nå.getMonth() + 1)}-${to(nå.getDate())}`;
}

function lokalTid(nå) {
  return nå.toTimeString().slice(0, 5);
}

// Norsk nummer: 8 sifre, med valgfri +47/0047 foran og mellomrom hvor som helst.
function erNorskTelefon(tekst) {
  return /^(\+47|0047)?\d{8}$/.test(tekst.replace(/\s/g, ""));
}

// Returnerer en melding per felt som har feil. Tomt objekt betyr at alt er i orden.
function validerBestilling(verdier, nå, språk = "nb") {
  const tekst = BOOKING_TEKST[språk === "en" ? "en" : "nb"];
  const feil = {};
  const idag = lokalDato(nå);

  if (!verdier.tjeneste) feil.tjeneste = tekst.tjeneste;
  if (!verdier.frisor) feil.frisor = tekst.frisor;

  if (!verdier.dato) feil.dato = tekst.dato;
  else if (verdier.dato < idag) feil.dato = tekst.datoPassert;

  if (!verdier.tid) feil.tid = tekst.tid;
  else if (verdier.dato === idag && verdier.tid <= lokalTid(nå)) feil.tid = tekst.tidPassert;

  if (!verdier.kundenavn.trim()) feil.kundenavn = tekst.kundenavn;

  if (!verdier.telefon.trim()) feil.telefon = tekst.telefon;
  else if (!erNorskTelefon(verdier.telefon)) feil.telefon = tekst.telefonUgyldig;

  if (!verdier.samtykke) feil.samtykke = tekst.samtykke;

  return feil;
}

function settOppBooking(dokument, klokke = () => new Date()) {
  const skjema = dokument.querySelector("form[data-booking]");
  if (!skjema) return;
  const felt = (id) => skjema.querySelector(`#${id}`);
  const svar = skjema.querySelector("[data-demo-svar]");
  const språk = dokument.documentElement?.lang === "en" ? "en" : "nb";

  const les = () =>
    Object.fromEntries(
      BOOKING_FELT.map((id) => [id, id === "samtykke" ? felt(id).checked : felt(id).value]),
    );

  const vis = (id, melding = "") => {
    felt(`${id}-feil`).textContent = melding;
    felt(id).setAttribute("aria-invalid", String(Boolean(melding)));
  };

  const settMin = () => felt("dato").setAttribute("min", lokalDato(klokke()));

  // Egne meldinger erstatter nettleserens bobler.
  skjema.noValidate = true;
  settMin();
  skjema.querySelector("[type=submit]").disabled = false;

  skjema.addEventListener("submit", (hendelse) => {
    hendelse.preventDefault();
    settMin();
    const feil = validerBestilling(les(), klokke(), språk);
    for (const id of BOOKING_FELT) vis(id, feil[id]);

    const første = BOOKING_FELT.find((id) => feil[id]);
    if (første) {
      svar.textContent = "";
      felt(første).focus();
      return;
    }
    skjema.reset();
    svar.textContent = BOOKING_TEKST[språk].svar;
  });

  // Meldingen forsvinner så snart feltet er rettet.
  const oppdater = () => {
    svar.textContent = "";
    const feil = validerBestilling(les(), klokke(), språk);
    for (const id of BOOKING_FELT) {
      if (felt(`${id}-feil`).textContent) vis(id, feil[id]);
    }
  };
  skjema.addEventListener("input", oppdater);
  skjema.addEventListener("change", oppdater);
}

if (typeof document !== "undefined") settOppBooking(document);
if (typeof module !== "undefined") {
  module.exports = { validerBestilling, erNorskTelefon, lokalDato, settOppBooking };
}
