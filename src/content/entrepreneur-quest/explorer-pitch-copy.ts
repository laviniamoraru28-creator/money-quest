export const explorerPitchChoices: Record<string, string[]> & { en: string[] } = {
  en: ["Fair price", "Made with care", "Ask customers", "Try a new design"],
  ro: ["Preț corect", "Făcut cu grijă", "Întreb clienții", "Încerc un model nou"],
  es: ["Precio justo", "Hecho con cuidado", "Preguntar a los clientes", "Probar un nuevo diseño"],
  fr: ["Prix juste", "Fabriqué avec soin", "Interroger les clients", "Essayer un nouveau modèle"],
  de: ["Fairer Preis", "Sorgfältig gemacht", "Kunden fragen", "Neues Design testen"],
  it: ["Prezzo equo", "Fatto con cura", "Chiedere ai clienti", "Provare un nuovo design"],
  pt: ["Preço justo", "Feito com cuidado", "Perguntar aos clientes", "Testar um novo modelo"],
  nl: ["Eerlijke prijs", "Met zorg gemaakt", "Klanten vragen", "Nieuw ontwerp testen"],
  pl: ["Uczciwa cena", "Starannie wykonane", "Zapytam klientów", "Wypróbuję nowy wzór"],
};

export function explorerNextStepIcon(saved: string): string {
  const choices = Object.values(explorerPitchChoices);
  if (choices.some(labels => labels[2] === saved)) return "💬";
  if (choices.some(labels => labels[3] === saved)) return "🎨";
  return "👣";
}
