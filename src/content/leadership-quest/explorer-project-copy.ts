import type { Locale } from "@/i18n/config";

export const explorerLeadershipProjectCopy: Record<Locale, {
  title: string;
  chooseProject: string;
  chooseRole: string;
  start: string;
  open: string;
  materials: string;
  time: string;
  add: string;
  use: string;
  teammateNeedsHelp: string;
  notice: string;
  help: string;
  helped: string;
  done: string;
  projects: Record<"community-garden" | "community-fair" | "accessible-exhibition", string>;
}> = {
  en: { title:"Team projects", chooseProject:"Choose a project", chooseRole:"Choose your role", start:"Start", open:"Open", materials:"Materials", time:"Time", add:"Add", use:"Use", teammateNeedsHelp:"A teammate needs help", notice:"Look", help:"Help", helped:"Helped", done:"Done", projects:{"community-garden":"Community garden","community-fair":"Community fair","accessible-exhibition":"Accessible exhibition"} },
  ro: { title:"Proiecte de echipă", chooseProject:"Alege proiectul", chooseRole:"Alege rolul", start:"Începe", open:"Deschide", materials:"Materiale", time:"Timp", add:"Adaugă", use:"Folosește", teammateNeedsHelp:"Un coleg are nevoie de ajutor", notice:"Privește", help:"Ajută", helped:"Ajutat", done:"Gata", projects:{"community-garden":"Grădina comunității","community-fair":"Târgul comunității","accessible-exhibition":"Expoziție accesibilă"} },
  es: { title:"Proyectos en equipo", chooseProject:"Elige un proyecto", chooseRole:"Elige tu rol", start:"Empezar", open:"Abrir", materials:"Materiales", time:"Tiempo", add:"Añadir", use:"Usar", teammateNeedsHelp:"Un compañero necesita ayuda", notice:"Mira", help:"Ayudar", helped:"Ayudado", done:"Listo", projects:{"community-garden":"Jardín comunitario","community-fair":"Feria comunitaria","accessible-exhibition":"Exposición accesible"} },
  fr: { title:"Projets d’équipe", chooseProject:"Choisis un projet", chooseRole:"Choisis ton rôle", start:"Commencer", open:"Ouvrir", materials:"Matériel", time:"Temps", add:"Ajouter", use:"Utiliser", teammateNeedsHelp:"Un coéquipier a besoin d’aide", notice:"Regarde", help:"Aider", helped:"Aidée", done:"Terminé", projects:{"community-garden":"Jardin partagé","community-fair":"Fête de quartier","accessible-exhibition":"Exposition accessible"} },
  de: { title:"Teamprojekte", chooseProject:"Projekt wählen", chooseRole:"Rolle wählen", start:"Start", open:"Öffnen", materials:"Material", time:"Zeit", add:"Hinzufügen", use:"Nutzen", teammateNeedsHelp:"Ein Teammitglied braucht Hilfe", notice:"Schau", help:"Helfen", helped:"Geholfen", done:"Fertig", projects:{"community-garden":"Gemeinschaftsgarten","community-fair":"Gemeindefest","accessible-exhibition":"Barrierefreie Ausstellung"} },
  it: { title:"Progetti di squadra", chooseProject:"Scegli un progetto", chooseRole:"Scegli il tuo ruolo", start:"Inizia", open:"Apri", materials:"Materiali", time:"Tempo", add:"Aggiungi", use:"Usa", teammateNeedsHelp:"Un compagno ha bisogno di aiuto", notice:"Guarda", help:"Aiuta", helped:"Aiutato", done:"Fatto", projects:{"community-garden":"Orto comunitario","community-fair":"Festa della comunità","accessible-exhibition":"Mostra accessibile"} },
  pt: { title:"Projetos de equipa", chooseProject:"Escolhe um projeto", chooseRole:"Escolhe o teu papel", start:"Começar", open:"Abrir", materials:"Materiais", time:"Tempo", add:"Adicionar", use:"Usar", teammateNeedsHelp:"Um colega precisa de ajuda", notice:"Olha", help:"Ajudar", helped:"Ajudado", done:"Concluído", projects:{"community-garden":"Horta comunitária","community-fair":"Feira da comunidade","accessible-exhibition":"Exposição acessível"} },
  nl: { title:"Teamprojecten", chooseProject:"Kies een project", chooseRole:"Kies je rol", start:"Start", open:"Open", materials:"Materialen", time:"Tijd", add:"Toevoegen", use:"Gebruiken", teammateNeedsHelp:"Een teamgenoot heeft hulp nodig", notice:"Kijk", help:"Help", helped:"Geholpen", done:"Klaar", projects:{"community-garden":"Buurttuin","community-fair":"Buurtfeest","accessible-exhibition":"Toegankelijke tentoonstelling"} },
  pl: { title:"Projekty zespołowe", chooseProject:"Wybierz projekt", chooseRole:"Wybierz rolę", start:"Start", open:"Otwórz", materials:"Materiały", time:"Czas", add:"Dodaj", use:"Użyj", teammateNeedsHelp:"Członek zespołu potrzebuje pomocy", notice:"Spójrz", help:"Pomóż", helped:"Pomoc udzielona", done:"Gotowe", projects:{"community-garden":"Ogród społeczności","community-fair":"Festyn społeczności","accessible-exhibition":"Dostępna wystawa"} },
};
