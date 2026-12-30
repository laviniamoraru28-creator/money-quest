"use client";

import {useEffect, useRef, useState} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const labels = {
  en: ["This stall takes shells for bread.", "The stall keeps the bread. Try a shell.", "The stall took your shell and gave you bread.", "Offer the stone", "Offer the shell"],
  ro: ["La taraba asta poți lua pâine cu o scoică.", "Pâinea rămâne la tarabă. Încearcă o scoică.", "Ai dat o scoică și ai primit pâine.", "Oferă piatra", "Oferă scoica"],
  es: ["En este puesto aceptan conchas a cambio de pan.", "El pan se queda en el puesto. Prueba con una concha.", "Has cambiado tu concha por pan.", "Ofrece la piedra", "Ofrece la concha"],
  fr: ["À ce stand, on accepte les coquillages en échange du pain.", "Le pain reste au stand. Essaie un coquillage.", "Tu as échangé ton coquillage contre du pain.", "Propose la pierre", "Propose le coquillage"],
  de: ["An diesem Stand bekommst du Brot für eine Muschel.", "Das Brot bleibt am Stand. Versuch es mit einer Muschel.", "Du hast deine Muschel gegen Brot getauscht.", "Biete den Stein an", "Biete die Muschel an"],
  it: ["A questa bancarella accettano conchiglie in cambio del pane.", "Il pane resta sulla bancarella. Prova con una conchiglia.", "Hai scambiato la tua conchiglia con il pane.", "Offri la pietra", "Offri la conchiglia"],
  pt: ["Nesta banca aceitam conchas em troca de pão.", "O pão fica na banca. Experimenta uma concha.", "Trocaste a tua concha por pão.", "Oferece a pedra", "Oferece a concha"],
  nl: ["Bij deze kraam krijg je brood voor een schelp.", "Het brood blijft bij de kraam. Probeer een schelp.", "Je hebt je schelp geruild voor brood.", "Bied de steen aan", "Bied de schelp aan"],
  pl: ["Przy tym straganie możesz wymienić muszlę na chleb.", "Chleb zostaje na straganie. Spróbuj użyć muszli.", "Oddajesz muszlę i dostajesz chleb.", "Zaoferuj kamień", "Zaoferuj muszlę"],
} satisfies Record<Locale, readonly [string, string, string, string, string]>;

const goldLabels = {
  en: ["This stall takes the play coin for an apple.", "The stall gives back the shiny medal. Try the play coin.", "The stall took the coin. You got an apple and kept the medal.", "Offer the medal", "Offer the play coin"],
  ro: ["La taraba asta primești un măr pentru o monedă de joc.", "Vânzătorul îți dă medalia strălucitoare înapoi. Încearcă moneda de joc.", "Ai dat moneda, ai primit mărul și ai păstrat medalia.", "Oferă medalia", "Oferă moneda de joc"],
  es: ["En este puesto aceptan la moneda de juguete por una manzana.", "Te devuelven la medalla brillante. Prueba con la moneda de juguete.", "Has dado la moneda y recibido una manzana. Conservas la medalla.", "Ofrece la medalla", "Ofrece la moneda de juguete"],
  fr: ["À ce stand, on accepte la pièce de jeu pour une pomme.", "On te rend la médaille brillante. Essaie la pièce de jeu.", "Tu as donné la pièce, reçu une pomme et gardé la médaille.", "Propose la médaille", "Propose la pièce de jeu"],
  de: ["An diesem Stand bekommst du einen Apfel für die Spielmünze.", "Du bekommst die glänzende Medaille zurück. Versuch es mit der Spielmünze.", "Du hast die Münze gegeben, einen Apfel bekommen und die Medaille behalten.", "Biete die Medaille an", "Biete die Spielmünze an"],
  it: ["A questa bancarella puoi usare la moneta giocattolo per comprare una mela.", "Ti ridanno la medaglia lucida. Prova con la moneta giocattolo.", "Hai dato la moneta, ricevuto una mela e tenuto la medaglia.", "Offri la medaglia", "Offri la moneta giocattolo"],
  pt: ["Nesta banca aceitam a moeda de brincar por uma maçã.", "Devolvem-te a medalha brilhante. Experimenta a moeda de brincar.", "Deste a moeda, recebeste uma maçã e ficaste com a medalha.", "Oferece a medalha", "Oferece a moeda de brincar"],
  nl: ["Bij deze kraam krijg je een appel voor de speelmunt.", "Je krijgt de glimmende medaille terug. Probeer de speelmunt.", "Je gaf de munt, kreeg een appel en hield de medaille.", "Bied de medaille aan", "Bied de speelmunt aan"],
  pl: ["Przy tym straganie dostaniesz jabłko za monetę do zabawy.", "Błyszczący medal wraca do ciebie. Spróbuj użyć monety do zabawy.", "Oddajesz monetę, dostajesz jabłko i zachowujesz medal.", "Zaoferuj medal", "Zaoferuj monetę do zabawy"],
} satisfies Record<Locale, readonly [string, string, string, string, string]>;

const travelLabels = {
  en: ["You’re visiting Harbour Town. The stall takes anchor coins for a pear.", "The stall gives your mountain coin back. Try the anchor coin.", "You paid with the anchor coin and got a pear. You still have the mountain coin.", "Offer the mountain coin", "Offer the anchor coin"],
  ro: ["Ești în Orașul Portului. Taraba acceptă monede cu ancoră pentru o pară.", "Vânzătorul îți dă înapoi moneda cu munte. Încearcă moneda cu ancoră.", "Ai plătit cu moneda cu ancoră și ai primit o pară. Moneda cu munte a rămas la tine.", "Oferă moneda cu munte", "Oferă moneda cu ancoră"],
  es: ["Estás en el Pueblo del Puerto. En el puesto aceptan monedas con ancla por una pera.", "Te devuelven la moneda con montaña. Prueba con la moneda con ancla.", "Pagaste con la moneda con ancla y recibiste una pera. Aún tienes la moneda con montaña.", "Ofrece la moneda con montaña", "Ofrece la moneda con ancla"],
  fr: ["Tu visites la Ville du Port. Au stand, on accepte les pièces à l’ancre pour une poire.", "On te rend la pièce à la montagne. Essaie la pièce à l’ancre.", "Tu as payé avec la pièce à l’ancre et reçu une poire. Tu as gardé la pièce à la montagne.", "Propose la pièce à la montagne", "Propose la pièce à l’ancre"],
  de: ["Du besuchst die Hafenstadt. Am Stand bekommst du eine Birne für eine Ankermünze.", "Du bekommst deine Bergmünze zurück. Versuch es mit der Ankermünze.", "Du hast mit der Ankermünze bezahlt und eine Birne bekommen. Die Bergmünze hast du noch.", "Biete die Bergmünze an", "Biete die Ankermünze an"],
  it: ["Stai visitando la Città del Porto. Alla bancarella accettano monete con l’ancora per una pera.", "Ti restituiscono la moneta con la montagna. Prova quella con l’ancora.", "Hai pagato con la moneta con l’ancora e hai ricevuto una pera. Hai ancora la moneta con la montagna.", "Offri la moneta con la montagna", "Offri la moneta con l’ancora"],
  pt: ["Estás a visitar a Vila do Porto. A banca aceita moedas com âncora em troca de uma pera.", "Devolvem-te a moeda com montanha. Experimenta a moeda com âncora.", "Pagaste com a moeda com âncora e recebeste uma pera. Ainda tens a moeda com montanha.", "Oferece a moeda com montanha", "Oferece a moeda com âncora"],
  nl: ["Je bezoekt Havenstad. Bij de kraam krijg je een peer voor een ankermunt.", "Je krijgt je bergmunt terug. Probeer de ankermunt.", "Je betaalde met de ankermunt en kreeg een peer. Je hebt de bergmunt nog.", "Bied de bergmunt aan", "Bied de ankermunt aan"],
  pl: ["Odwiedzasz Miasto Portowe. Na straganie dostaniesz gruszkę za monetę z kotwicą.", "Dostajesz z powrotem monetę z górą. Spróbuj użyć monety z kotwicą.", "Płacisz monetą z kotwicą i dostajesz gruszkę. Moneta z górą zostaje u ciebie.", "Zaoferuj monetę z górą", "Zaoferuj monetę z kotwicą"],
} satisfies Record<Locale, readonly [string, string, string, string, string]>;

const copyByVariant = {shell: labels, gold: goldLabels, travel: travelLabels};

const offers = {
  shell: {accepted: "shell", rejected: "stone", currency: "🐚", other: "🪨", item: "🥖", shop: "🏪"},
  gold: {accepted: "coin", rejected: "medal", currency: "🪙", other: "🏅", item: "🍎", shop: "🏪"},
  travel: {accepted: "anchor", rejected: "mountain", currency: "🪙⚓", other: "🪙⛰️", item: "🍐", shop: "⚓🏪"},
} as const;

type Props = {
  variant?: keyof typeof offers;
  locale: Locale;
  ready: boolean;
  saved: boolean;
  saveLabel: string;
  saveError: string;
  onSave: () => void;
};

export function ExplorerMuseumShellMarket({locale, ready, saved, saveLabel, saveError, onSave, variant = "shell"}: Props) {
  const [state, setState] = useState<"offer" | "retry" | "bought">("offer");
  const save = useRef<HTMLButtonElement>(null);
  const [instruction, retry, success, otherLabel, acceptedLabel] = copyByVariant[variant][locale];
  const {accepted, rejected, currency, other, item, shop} = offers[variant];
  const bought = state === "bought";
  const feedback = bought ? success : state === "retry" ? retry : "";

  useEffect(() => {
    if (bought) save.current?.focus();
  }, [bought]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-shell-market={state} data-market-variant={variant}>
    {!feedback && <p data-museum-objective className="sr-only">{instruction}</p>}
    <ReadAloudButton text={feedback || instruction} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="rounded-xl bg-fog p-4 text-2xl">
      <div aria-hidden="true" className="flex flex-wrap items-center gap-4">
        <span data-shell-market-stall>{bought ? `${shop} ${currency}` : `${shop} ${item} · ${currency} ✓`}</span>
        <span>{bought ? "⇄ ✓" : state === "retry" ? "↻" : "⇄"}</span>
        <span data-shell-market-learner>{bought ? `🙋 ${item} ${other}` : `🙋 ${currency} ${other}`}</span>
      </div>
      <span className="sr-only">{feedback}</span>
    </div>
    {bought ? <button ref={save} type="button" disabled={!ready} onClick={onSave}
      className="min-h-12 justify-self-start rounded-xl bg-teal px-5 py-3 font-semibold text-white" data-shell-market-save>
      <span aria-hidden="true">{saved ? "✓ 📘 " : "→ 📘 "}</span>{saveLabel}
    </button> : <div className="flex flex-wrap gap-3">
      <button type="button" aria-label={otherLabel} data-shell-market-offer={rejected} onClick={() => setState("retry")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">{other}</button>
      <button type="button" aria-label={acceptedLabel} data-shell-market-offer={accepted} onClick={() => setState("bought")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">{currency}</button>
    </div>}
    {saveError && <p role="status">{saveError}</p>}
  </div>;
}
