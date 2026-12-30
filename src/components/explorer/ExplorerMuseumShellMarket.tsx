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

const offers = {
  shell: {accepted: "shell", rejected: "stone", currency: "🐚", other: "🪨", item: "🥖"},
  gold: {accepted: "coin", rejected: "medal", currency: "🪙", other: "🏅", item: "🍎"},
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
  const [instruction, retry, success, otherLabel, acceptedLabel] = (variant === "gold" ? goldLabels : labels)[locale];
  const {accepted, rejected, currency, other, item} = offers[variant];
  const bought = state === "bought";
  const feedback = bought ? success : state === "retry" ? retry : "";

  useEffect(() => {
    if (bought) save.current?.focus();
  }, [bought]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-shell-market={state} data-market-variant={variant}>
    <ReadAloudButton text={feedback || instruction} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="rounded-xl bg-fog p-4 text-2xl">
      <div aria-hidden="true" className="flex flex-wrap items-center gap-4">
        <span data-shell-market-stall>{bought ? `🏪 ${currency}` : `🏪 ${item} · ${currency} ✓`}</span>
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
