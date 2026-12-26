// Vanlig skript (ikke modul), så sidene også virker rett fra disk.
function settArstall(dokument, dato) {
  const felt = dokument.querySelector("[data-arstall]");
  if (felt) felt.textContent = String(dato.getFullYear());
}

if (typeof document !== "undefined") settArstall(document, new Date());
if (typeof module !== "undefined") module.exports = { settArstall };
