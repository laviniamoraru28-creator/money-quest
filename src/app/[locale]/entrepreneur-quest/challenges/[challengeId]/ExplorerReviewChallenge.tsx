"use client";

import { useState } from "react";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

const COPY: Record<string, readonly [string, string, string, string, string, string, string]> = {
  en: ["Listen to the customer and help put it right.", "Listen", "Move on", "Apologize and replace the torn bag", "The customer is still upset", "The bag is torn", "The customer has a new bag"],
  ro: ["Ascultă clientul și ajută-l să rezolve problema.", "Ascultă", "Treci mai departe", "Cere-ți scuze și înlocuiește punga ruptă", "Clientul este încă supărat", "Punga este ruptă", "Clientul a primit o pungă nouă"],
  es: ["Escucha al cliente y ayúdale a resolver el problema.", "Escucha", "Sigue adelante", "Discúlpate y cambia la bolsa rota", "El cliente sigue molesto", "La bolsa está rota", "El cliente tiene una bolsa nueva"],
  fr: ["Écoute le client et aide-le à résoudre le problème.", "Écoute", "Passe au suivant", "Excuse-toi et remplace le sac déchiré", "Le client est toujours contrarié", "Le sac est déchiré", "Le client a un sac neuf"],
  de: ["Hör dem Kunden zu und hilf ihm.", "Hör zu", "Geh weiter", "Entschuldige dich und ersetze die kaputte Tüte", "Der Kunde ist noch unzufrieden", "Die Tüte ist gerissen", "Der Kunde hat eine neue Tüte"],
  it: ["Ascolta il cliente e aiutalo a risolvere il problema.", "Ascolta", "Vai avanti", "Chiedi scusa e sostituisci il sacchetto rotto", "Il cliente è ancora contrariato", "Il sacchetto è rotto", "Il cliente ha un sacchetto nuovo"],
  pt: ["Ouve o cliente e ajuda a resolver o problema.", "Ouve", "Segue em frente", "Pede desculpa e troca o saco rasgado", "O cliente continua aborrecido", "O saco está rasgado", "O cliente tem um saco novo"],
  nl: ["Luister naar de klant en help het probleem op te lossen.", "Luister", "Ga verder", "Bied je excuses aan en vervang de kapotte tas", "De klant is nog boos", "De tas is gescheurd", "De klant heeft een nieuwe tas"],
  pl: ["Posłuchaj klienta i pomóż rozwiązać problem.", "Posłuchaj", "Idź dalej", "Przeproś i wymień podartą torbę", "Klient nadal jest niezadowolony", "Torba jest podarta", "Klient ma nową torbę"],
};

export function ExplorerReviewChallenge({ locale, onComplete }: { locale:string; onComplete:() => void }) {
  const [stage, setStage] = useState<"start" | "retry" | "inspect" | "resolved">("start");
  const [prompt, listen, moveOn, repair, upset, torn, resolved] = COPY[locale] ?? COPY.en!;
  return (
    <section data-explorer-review={stage} aria-label={prompt} className="mt-sm grid gap-sm text-center">
      <div className="flex justify-center"><ReadAloudButton text={prompt} uiLocale={explorerSpeechLang()} /></div>
      <div role="status" className="min-h-16 text-3xl">
        <span aria-hidden="true">{stage === "resolved" ? "🛍️ → 🙂 ✓" : stage === "inspect" ? "🔍 🛍️✕" : stage === "retry" ? "🙁 🛍️✕ ↻" : "🙁 💬"}</span>
        <span className="sr-only">{stage === "resolved" ? resolved : stage === "inspect" ? torn : upset}</span>
      </div>
      {(stage === "start" || stage === "retry") && (
        <div className="grid grid-cols-2 gap-xs">
          <button type="button" data-review-action="listen" aria-label={listen} onClick={() => setStage("inspect")}
            className="min-h-20 rounded-2xl border-2 border-teal bg-white text-3xl"><span aria-hidden="true">👂💬</span></button>
          <button type="button" data-review-action="move-on" aria-label={moveOn} onClick={() => setStage("retry")}
            className="min-h-20 rounded-2xl border-2 border-teal bg-white text-3xl"><span aria-hidden="true">🚶 →</span></button>
        </div>
      )}
      {stage === "inspect" && (
        <button type="button" data-review-action="replace" aria-label={repair} onClick={() => { setStage("resolved"); onComplete(); }}
          className="min-h-20 rounded-2xl border-2 border-teal bg-white text-3xl"><span aria-hidden="true">🤝 🛍️ → 🧑</span></button>
      )}
    </section>
  );
}
