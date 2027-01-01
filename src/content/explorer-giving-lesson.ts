import type { Locale } from "@/i18n/config";

/**
 * Lesson 7, Giving — three screens covering the brief's four points:
 * donating 1 of 5 coins and seeing the remainder happen together (the
 * sort activity's own success message states how many are left), then a
 * free choice of cause (no "wrong" option — both are valid, so this is a
 * plain unvalidated choice, not an ExplorerPictureChoice), then a
 * visible cash donation to the selected cause.
 */
type Fields =
  | "prompt1" | "coinLabel" | "giveBox" | "keepBox" | "remainderMessage"
  | "prompt2" | "cause1" | "cause2" | "causePicked"
  | "prompt3" | "sendChoice" | "closeChoice"
  | "replay" | "retry" | "success" | "next";

const fields: readonly Fields[] = [
  "prompt1", "coinLabel", "giveBox", "keepBox", "remainderMessage",
  "prompt2", "cause1", "cause2", "causePicked",
  "prompt3", "sendChoice", "closeChoice",
  "replay", "retry", "success", "next",
];

const rows: Record<Locale, string> = {
  en: "You have 5 coins. Give 1 coin to help someone.|Coin|Give|Keep|You gave 1 coin. You have 4 coins left!|Who would you like to help?|An animal shelter|A food bank|Great choice! That helps people.|Ready to give your coin?|Give the coin|Keep the coin|Listen|Try again|Well done!|Continue",
  ro: "Ai 5 monede. Dă 1 monedă ca să ajuți pe cineva.|Monedă|Dăruiește|Păstrează|Ai dăruit 1 monedă. Mai ai 4 monede!|Pe cine ai vrea să ajuți?|Un adăpost pentru animale|O bancă de alimente|Alegere grozavă! Asta ajută oamenii.|Ești gata să dăruiești moneda?|Dăruiește moneda|Păstrează moneda|Ascultă|Mai încearcă|Bravo!|Continuă",
  es: "Tienes 5 monedas. Da 1 moneda para ayudar a alguien.|Moneda|Dar|Guardar|¡Diste 1 moneda. Te quedan 4 monedas!|¿A quién te gustaría ayudar?|Un refugio de animales|Un banco de alimentos|¡Gran elección! Eso ayuda a la gente.|¿Listo para dar tu moneda?|Dar la moneda|Guardar la moneda|Escuchar|Inténtalo de nuevo|¡Muy bien!|Continuar",
  fr: "Tu as 5 pièces. Donne 1 pièce pour aider quelqu’un.|Pièce|Donner|Garder|Tu as donné 1 pièce. Il te reste 4 pièces !|Qui aimerais-tu aider ?|Un refuge pour animaux|Une banque alimentaire|Excellent choix ! Cela aide les gens.|Prêt à donner ta pièce ?|Donner la pièce|Garder la pièce|Écouter|Réessaie|Bravo !|Continuer",
  de: "Du hast 5 Münzen. Gib 1 Münze, um jemandem zu helfen.|Münze|Geben|Behalten|Du hast 1 Münze gegeben. Du hast noch 4 Münzen!|Wem möchtest du helfen?|Einem Tierheim|Einer Tafel|Tolle Wahl! Das hilft Menschen.|Möchtest du deine Münze geben?|Münze geben|Münze behalten|Anhören|Versuch es noch einmal|Super gemacht!|Weiter",
  it: "Hai 5 monete. Dai 1 moneta per aiutare qualcuno.|Moneta|Dai|Tieni|Hai dato 1 moneta. Ti restano 4 monete!|Chi vorresti aiutare?|Un rifugio per animali|Un banco alimentare|Ottima scelta! Questo aiuta le persone.|Vuoi donare la tua moneta?|Dona la moneta|Tieni la moneta|Ascolta|Riprova|Bravo!|Continua",
  pt: "Tens 5 moedas. Dá 1 moeda para ajudar alguém.|Moeda|Dar|Guardar|Deste 1 moeda. Ficaste com 4 moedas!|Quem gostarias de ajudar?|Um abrigo de animais|Um banco alimentar|Ótima escolha! Isso ajuda as pessoas.|Queres dar a tua moeda?|Dar a moeda|Guardar a moeda|Ouvir|Tenta novamente|Muito bem!|Continuar",
  nl: "Je hebt 5 munten. Geef 1 munt om iemand te helpen.|Munt|Geven|Houden|Je gaf 1 munt. Je hebt nog 4 munten over!|Wie zou je willen helpen?|Een dierenopvang|Een voedselbank|Goede keuze! Dat helpt mensen.|Wil je je munt geven?|De munt geven|De munt houden|Luisteren|Probeer opnieuw|Goed gedaan!|Verder",
  pl: "Masz 5 monet. Oddaj 1 monetę, żeby komuś pomóc.|Moneta|Oddaj|Zachowaj|Oddałeś 1 monetę. Zostały ci 4 monety!|Komu chciałbyś pomóc?|Schronisku dla zwierząt|Bankowi żywności|Świetny wybór! To pomaga ludziom.|Chcesz oddać swoją monetę?|Oddaj monetę|Zachowaj monetę|Posłuchaj|Spróbuj ponownie|Brawo!|Dalej",
};

type Copy = Record<Fields, string>;
export const givingLessonCopy: Record<Locale, Copy> = Object.fromEntries(
  Object.entries(rows).map(([locale, row]) => {
    const values = row.split("|");
    if (values.length !== fields.length) throw new Error(`explorer-giving-lesson copy missing: ${locale}`);
    return [locale, Object.fromEntries(fields.map((field, i) => [field, values[i]]))];
  })
) as Record<Locale, Copy>;
