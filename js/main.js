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

if (typeof document !== "undefined") {
  settArstall(document, new Date());
  settOppMeny(document);
}
if (typeof module !== "undefined") module.exports = { settArstall, settOppMeny };
