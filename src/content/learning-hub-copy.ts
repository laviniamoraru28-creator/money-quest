import type { Locale } from "@/i18n/config";

export interface LearningHubCopy {
  title: string;
  shortTitle: string;
  intro: string;
  continueLabel: string;
  chooseLevel: string;
  backToMap: string;
  wallet: string;
  passport: string;
  achievements: string;
  skills: string;
  certificates: string;
  balance: string;
  earned: string;
  spent: string;
  localOnly: string;
  demonstrated: string;
  evidence: string;
  viewCertificates: string;
  loading: string;
  status: { not_started: string; in_progress: string; completed: string };
  quests: { money: string; entrepreneur: string; leadership: string; ai: string };
}

export const learningHubCopy: Record<Locale, LearningHubCopy> = {
  en: {
    shortTitle: "Hub",
    title: "My Learning Hub", intro: "See your journey and choose what comes next.", continueLabel: "Continue my adventure",
    chooseLevel: "Choose my level", backToMap: "World map", wallet: "My Wallet", passport: "My Adventure Passport",
    achievements: "My Achievements", skills: "My Skills Portfolio", certificates: "My Certificates",
    balance: "Balance", earned: "Earned", spent: "Spent", localOnly: "Saved only on this device.",
    demonstrated: "Demonstrated", evidence: "learning activities", viewCertificates: "View my certificates", loading: "Loading…",
    status: {not_started:"Not started",in_progress:"In progress",completed:"Completed"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  ro: {
    shortTitle: "Centru",
    title: "Centrul meu de învățare", intro: "Vezi parcursul tău și alege ce urmează.", continueLabel: "Continuă aventura",
    chooseLevel: "Alege nivelul", backToMap: "Harta lumii", wallet: "Portofelul meu", passport: "Pașaportul aventurii",
    achievements: "Recompensele mele", skills: "Portofoliul abilităților", certificates: "Certificatele mele",
    balance: "Sold", earned: "Câștigat", spent: "Folosit", localOnly: "Salvat doar pe acest dispozitiv.",
    demonstrated: "Demonstrat", evidence: "activități de învățare", viewCertificates: "Vezi certificatele", loading: "Se încarcă…",
    status: {not_started:"Neînceput",in_progress:"În lucru",completed:"Finalizat"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  es: {
    shortTitle: "Centro",
    title: "Mi centro de aprendizaje", intro: "Mira tu recorrido y elige qué hacer después.", continueLabel: "Continuar mi aventura",
    chooseLevel: "Elegir mi nivel", backToMap: "Mapa del mundo", wallet: "Mi cartera", passport: "Mi pasaporte de aventura",
    achievements: "Mis logros", skills: "Mi portafolio de habilidades", certificates: "Mis certificados",
    balance: "Saldo", earned: "Ganado", spent: "Usado", localOnly: "Guardado solo en este dispositivo.",
    demonstrated: "Demostrado", evidence: "actividades de aprendizaje", viewCertificates: "Ver mis certificados", loading: "Cargando…",
    status: {not_started:"Sin empezar",in_progress:"En progreso",completed:"Completado"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  fr: {
    shortTitle: "Espace",
    title: "Mon espace d’apprentissage", intro: "Regarde ton parcours et choisis la suite.", continueLabel: "Continuer mon aventure",
    chooseLevel: "Choisir mon niveau", backToMap: "Carte du monde", wallet: "Mon portefeuille", passport: "Mon passeport d’aventure",
    achievements: "Mes réussites", skills: "Mon portfolio de compétences", certificates: "Mes certificats",
    balance: "Solde", earned: "Gagné", spent: "Utilisé", localOnly: "Enregistré uniquement sur cet appareil.",
    demonstrated: "Démontré", evidence: "activités d’apprentissage", viewCertificates: "Voir mes certificats", loading: "Chargement…",
    status: {not_started:"Non commencé",in_progress:"En cours",completed:"Terminé"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  de: {
    shortTitle: "Zentrum",
    title: "Mein Lernzentrum", intro: "Sieh deinen Weg und wähle den nächsten Schritt.", continueLabel: "Abenteuer fortsetzen",
    chooseLevel: "Stufe wählen", backToMap: "Weltkarte", wallet: "Meine Geldbörse", passport: "Mein Abenteuerpass",
    achievements: "Meine Erfolge", skills: "Mein Fähigkeiten-Portfolio", certificates: "Meine Zertifikate",
    balance: "Guthaben", earned: "Verdient", spent: "Verwendet", localOnly: "Nur auf diesem Gerät gespeichert.",
    demonstrated: "Gezeigt", evidence: "Lernaktivitäten", viewCertificates: "Zertifikate ansehen", loading: "Laden…",
    status: {not_started:"Nicht begonnen",in_progress:"In Arbeit",completed:"Abgeschlossen"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  it: {
    shortTitle: "Centro",
    title: "Il mio centro di apprendimento", intro: "Guarda il tuo percorso e scegli il prossimo passo.", continueLabel: "Continua l’avventura",
    chooseLevel: "Scegli il livello", backToMap: "Mappa del mondo", wallet: "Il mio portafoglio", passport: "Il mio passaporto d’avventura",
    achievements: "I miei traguardi", skills: "Il mio portfolio delle abilità", certificates: "I miei certificati",
    balance: "Saldo", earned: "Guadagnato", spent: "Usato", localOnly: "Salvato solo su questo dispositivo.",
    demonstrated: "Dimostrato", evidence: "attività di apprendimento", viewCertificates: "Vedi i certificati", loading: "Caricamento…",
    status: {not_started:"Non iniziato",in_progress:"In corso",completed:"Completato"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  pt: {
    shortTitle: "Centro",
    title: "O meu centro de aprendizagem", intro: "Vê o teu percurso e escolhe o próximo passo.", continueLabel: "Continuar a aventura",
    chooseLevel: "Escolher o nível", backToMap: "Mapa do mundo", wallet: "A minha carteira", passport: "O meu passaporte de aventura",
    achievements: "As minhas conquistas", skills: "O meu portefólio de competências", certificates: "Os meus certificados",
    balance: "Saldo", earned: "Ganho", spent: "Usado", localOnly: "Guardado apenas neste dispositivo.",
    demonstrated: "Demonstrado", evidence: "atividades de aprendizagem", viewCertificates: "Ver certificados", loading: "A carregar…",
    status: {not_started:"Não iniciado",in_progress:"Em curso",completed:"Concluído"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  nl: {
    shortTitle: "Centrum",
    title: "Mijn leercentrum", intro: "Bekijk je reis en kies wat hierna komt.", continueLabel: "Ga verder met mijn avontuur",
    chooseLevel: "Kies mijn niveau", backToMap: "Wereldkaart", wallet: "Mijn portemonnee", passport: "Mijn avonturenpaspoort",
    achievements: "Mijn prestaties", skills: "Mijn vaardighedenportfolio", certificates: "Mijn certificaten",
    balance: "Saldo", earned: "Verdiend", spent: "Gebruikt", localOnly: "Alleen op dit apparaat opgeslagen.",
    demonstrated: "Aangetoond", evidence: "leeractiviteiten", viewCertificates: "Bekijk mijn certificaten", loading: "Laden…",
    status: {not_started:"Niet gestart",in_progress:"Bezig",completed:"Voltooid"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
  pl: {
    shortTitle: "Centrum",
    title: "Moje centrum nauki", intro: "Zobacz swoją drogę i wybierz następny krok.", continueLabel: "Kontynuuj przygodę",
    chooseLevel: "Wybierz poziom", backToMap: "Mapa świata", wallet: "Mój portfel", passport: "Mój paszport przygody",
    achievements: "Moje osiągnięcia", skills: "Moje portfolio umiejętności", certificates: "Moje certyfikaty",
    balance: "Saldo", earned: "Zdobyto", spent: "Wykorzystano", localOnly: "Zapisano tylko na tym urządzeniu.",
    demonstrated: "Wykazano", evidence: "aktywności edukacyjne", viewCertificates: "Zobacz certyfikaty", loading: "Wczytywanie…",
    status: {not_started:"Nie rozpoczęto",in_progress:"W trakcie",completed:"Ukończono"},
    quests: {money:"Money Quest",entrepreneur:"Entrepreneur Quest",leadership:"Leadership Quest",ai:"AI Quest"},
  },
};
