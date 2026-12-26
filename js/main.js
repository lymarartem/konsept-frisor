// Vanlig skript (ikke modul), så sidene også virker rett fra disk.
function settArstall(dokument, dato) {
  const felt = dokument.querySelector("[data-arstall]");
  if (felt) felt.textContent = String(dato.getFullYear());
}

// Burgermeny på mobil. CSS skjuler menyen ut fra aria-expanded.
function settOppMeny(dokument) {
  const knapp = dokument.querySelector(".menyknapp");
  if (!knapp) return;
  const sett = (åpen) => knapp.setAttribute("aria-expanded", String(åpen));

  knapp.hidden = false;
  knapp.addEventListener("click", () => sett(knapp.getAttribute("aria-expanded") !== "true"));
  dokument.addEventListener("keydown", (hendelse) => {
    if (hendelse.key !== "Escape" || knapp.getAttribute("aria-expanded") !== "true") return;
    sett(false);
    knapp.focus();
  });
}

// Demoskjema: sender ingenting. Knappen er av til skriptet kan stoppe innsendingen.
function settOppDemoSkjema(dokument) {
  // Bestillingsskjemaet har sin egen håndtering i booking.js.
  const skjema = dokument.querySelector("form[data-demo]:not([data-booking])");
  if (!skjema) return;
  const svar = skjema.querySelector("[data-demo-svar]");

  skjema.querySelector("[type=submit]").disabled = false;
  skjema.addEventListener("submit", (hendelse) => {
    hendelse.preventDefault();
    skjema.reset();
    svar.textContent =
      dokument.documentElement?.lang === "en"
        ? "This is a demo – your question was not sent."
        : "Dette er en demo – spørsmålet ble ikke sendt.";
  });
}

if (typeof document !== "undefined") {
  settArstall(document, new Date());
  settOppMeny(document);
  settOppDemoSkjema(document);
}
if (typeof module !== "undefined") module.exports = { settArstall, settOppMeny, settOppDemoSkjema };
