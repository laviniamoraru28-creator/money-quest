import type { Locale } from "@/i18n/config";

export interface ResumeCopy {
  title: string;
  question: string;
  continueLabel: string;
  dismissLabel: string;
}

export const resumeCopy: Record<Locale, ResumeCopy> = {
  en: { title: "Welcome back", question: "Continue where you stopped?", continueLabel: "Continue", dismissLabel: "Not now" },
  ro: { title: "Bine ai revenit", question: "Continui de unde ai rămas?", continueLabel: "Continuă", dismissLabel: "Nu acum" },
  es: { title: "Qué bueno verte", question: "¿Sigues donde lo dejaste?", continueLabel: "Continuar", dismissLabel: "Ahora no" },
  fr: { title: "Bon retour", question: "Continuer où tu t’es arrêté ?", continueLabel: "Continuer", dismissLabel: "Pas maintenant" },
  de: { title: "Willkommen zurück", question: "Dort weitermachen?", continueLabel: "Weiter", dismissLabel: "Jetzt nicht" },
  it: { title: "Bentornato", question: "Continui da dove eri?", continueLabel: "Continua", dismissLabel: "Non ora" },
  pt: { title: "Bem-vindo de volta", question: "Continuar de onde paraste?", continueLabel: "Continuar", dismissLabel: "Agora não" },
  nl: { title: "Welkom terug", question: "Doorgaan waar je stopte?", continueLabel: "Doorgaan", dismissLabel: "Nu niet" },
  pl: { title: "Witaj ponownie", question: "Kontynuować od ostatniego miejsca?", continueLabel: "Kontynuuj", dismissLabel: "Nie teraz" },
};
