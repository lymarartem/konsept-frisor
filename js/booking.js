// Demo-bestilling: validerer i nettleseren og sender ingenting.
// Vanlig skript (ikke modul), så siden også virker rett fra disk.
const BOOKING_FELT = ["tjeneste", "frisor", "dato", "tid", "kundenavn", "telefon", "samtykke"];
const BOOKING_SVAR = "Dette er en demo — bestillingen sendes ikke";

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
function validerBestilling(verdier, nå) {
  const feil = {};
  const idag = lokalDato(nå);

  if (!verdier.tjeneste) feil.tjeneste = "Velg en tjeneste.";
  if (!verdier.frisor) feil.frisor = "Velg en frisør, eller «Hvem som helst».";

  if (!verdier.dato) feil.dato = "Velg en dato.";
  else if (verdier.dato < idag) feil.dato = "Datoen har vært. Velg i dag eller en senere dag.";

  if (!verdier.tid) feil.tid = "Velg et klokkeslett.";
  else if (verdier.dato === idag && verdier.tid <= lokalTid(nå)) {
    feil.tid = "Klokkeslettet har vært. Velg et senere tidspunkt.";
  }

  if (!verdier.kundenavn.trim()) feil.kundenavn = "Skriv inn navnet ditt.";

  if (!verdier.telefon.trim()) feil.telefon = "Skriv inn telefonnummeret ditt.";
  else if (!erNorskTelefon(verdier.telefon)) feil.telefon = "Telefonnummeret må ha 8 sifre.";

  if (!verdier.samtykke) feil.samtykke = "Du må samtykke for å prøve bestillingen.";

  return feil;
}

function settOppBooking(dokument, klokke = () => new Date()) {
  const skjema = dokument.querySelector("form[data-booking]");
  if (!skjema) return;
  const felt = (id) => skjema.querySelector(`#${id}`);
  const svar = skjema.querySelector("[data-demo-svar]");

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
    const feil = validerBestilling(les(), klokke());
    for (const id of BOOKING_FELT) vis(id, feil[id]);

    const første = BOOKING_FELT.find((id) => feil[id]);
    if (første) {
      svar.textContent = "";
      felt(første).focus();
      return;
    }
    skjema.reset();
    svar.textContent = BOOKING_SVAR;
  });

  // Meldingen forsvinner så snart feltet er rettet.
  const oppdater = () => {
    svar.textContent = "";
    const feil = validerBestilling(les(), klokke());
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
