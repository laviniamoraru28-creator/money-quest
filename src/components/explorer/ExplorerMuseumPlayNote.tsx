"use client";

import {useEffect, useRef, useState} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const copy = {
  en: ["Match the pictured star on our play note.", "Look at the note again. Find the star.", "You found the star. Tap the play note to buy bread.", "You paid with the play note and got bread.", "Choose the moon", "Choose the star"],
  ro: ["Găsește steluța de pe bancnota de joc.", "Privește iar bancnota. Caută steluța.", "Ai găsit steluța. Atinge bancnota de joc ca să cumperi pâine.", "Ai plătit cu bancnota de joc și ai primit pâine.", "Alege luna", "Alege steluța"],
  es: ["Encuentra la estrella del billete de juguete.", "Mira otra vez el billete. Busca la estrella.", "Has encontrado la estrella. Toca el billete de juguete para comprar pan.", "Pagaste con el billete de juguete y recibiste pan.", "Elige la luna", "Elige la estrella"],
  fr: ["Retrouve l’étoile du billet de jeu.", "Regarde encore le billet. Cherche l’étoile.", "Tu as trouvé l’étoile. Touche le billet de jeu pour acheter du pain.", "Tu as payé avec le billet de jeu et reçu du pain.", "Choisis la lune", "Choisis l’étoile"],
  de: ["Finde den Stern auf dem Spielgeldschein.", "Sieh dir den Schein noch einmal an. Suche den Stern.", "Du hast den Stern gefunden. Tippe auf den Spielgeldschein, um Brot zu kaufen.", "Du hast mit dem Spielgeldschein bezahlt und Brot bekommen.", "Wähle den Mond", "Wähle den Stern"],
  it: ["Trova la stella sulla banconota giocattolo.", "Guarda di nuovo la banconota. Cerca la stella.", "Hai trovato la stella. Tocca la banconota giocattolo per comprare il pane.", "Hai pagato con la banconota giocattolo e hai ricevuto il pane.", "Scegli la luna", "Scegli la stella"],
  pt: ["Encontra a estrela na nota de brincar.", "Volta a olhar para a nota. Procura a estrela.", "Encontraste a estrela. Toca na nota de brincar para comprar pão.", "Pagaste com a nota de brincar e recebeste pão.", "Escolhe a lua", "Escolhe a estrela"],
  nl: ["Zoek de ster op het speelbiljet.", "Kijk nog eens naar het biljet. Zoek de ster.", "Je hebt de ster gevonden. Tik op het speelbiljet om brood te kopen.", "Je hebt met het speelbiljet betaald en brood gekregen.", "Kies de maan", "Kies de ster"],
  pl: ["Znajdź gwiazdkę na banknocie do zabawy.", "Spójrz ponownie na banknot. Poszukaj gwiazdki.", "Gwiazdka znaleziona. Dotknij banknotu do zabawy, żeby kupić chleb.", "Płacisz banknotem do zabawy i dostajesz chleb.", "Wybierz księżyc", "Wybierz gwiazdkę"],
} satisfies Record<Locale, readonly [string, string, string, string, string, string]>;

type Props = {
  locale: Locale;
  ready: boolean;
  saved: boolean;
  saveLabel: string;
  saveError: string;
  onSave: () => void;
};

export function ExplorerMuseumPlayNote({locale, ready, saved, saveLabel, saveError, onSave}: Props) {
  const [step, setStep] = useState<"look" | "retry" | "pay" | "saved-ready">("look");
  const action = useRef<HTMLButtonElement>(null);
  const [prompt, retry, pay, done, moon, star] = copy[locale];
  const text = {look: prompt, retry, pay, "saved-ready": done}[step];
  const selecting = step === "look" || step === "retry";

  useEffect(() => {
    if (step === "pay" || step === "saved-ready") action.current?.focus();
  }, [step]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-play-note={step}>
    {step === "look" && <p data-museum-objective className="sr-only">{text}</p>}
    <ReadAloudButton text={text} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="rounded-xl bg-fog p-4 text-2xl">
      <span aria-hidden="true" data-play-note-scene>
        {step === "saved-ready" ? "💵⭐ → 🏪 · 🥖 → 🙋" : step === "pay" ? "💵⭐ ✓" : "🔍 💵⭐"}
        {step === "retry" && " ↻"}
      </span>
      <span className="sr-only">{step !== "look" ? text : ""}</span>
    </div>
    {selecting && <div className="flex flex-wrap gap-3">
      <button type="button" data-play-note-match="moon" aria-label={moon} onClick={() => setStep("retry")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">🌙</button>
      <button type="button" data-play-note-match="star" aria-label={star} onClick={() => setStep("pay")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">⭐</button>
    </div>}
    {step === "pay" && <button ref={action} type="button" data-play-note-pay aria-label={pay} onClick={() => setStep("saved-ready")}
      className="min-h-12 justify-self-start rounded-xl border-2 border-teal px-5 py-3 text-2xl">
      <span aria-hidden="true">💵⭐ → 🏪</span>
    </button>}
    {step === "saved-ready" && <button ref={action} type="button" disabled={!ready} data-play-note-save onClick={onSave}
      className="min-h-12 justify-self-start rounded-xl bg-teal px-5 py-3 font-semibold text-white">
      <span aria-hidden="true">{saved ? "✓ 📘 " : "→ 📘 "}</span>{saveLabel}
    </button>}
    {saveError && <p role="status">{saveError}</p>}
  </div>;
}
