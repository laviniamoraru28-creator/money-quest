"use client";

import { useState } from "react";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

const COPY: Record<string, readonly [string, string, string, string, string, string, string]> = {
  en: ["Find out what the customer needs, then offer an item.", "Ask the customer", "Offer a cap", "Offer an umbrella", "They need to stay dry", "Still getting wet. Try again.", "The umbrella kept them dry"],
  ro: ["Află de ce are nevoie clientul, apoi oferă-i un obiect.", "Întreabă clientul", "Oferă o șapcă", "Oferă o umbrelă", "Vrea să se ferească de ploaie", "Încă se udă. Mai încearcă.", "Umbrela îl ferește de ploaie"],
  es: ["Averigua qué necesita el cliente y ofrécele un artículo.", "Pregunta al cliente", "Ofrece una gorra", "Ofrece un paraguas", "Quiere protegerse de la lluvia", "Se sigue mojando. Inténtalo otra vez.", "El paraguas le protege de la lluvia"],
  fr: ["Découvre ce dont le client a besoin et propose-lui un objet.", "Demande au client", "Propose une casquette", "Propose un parapluie", "Il veut rester au sec", "Il se mouille encore. Réessaie.", "Le parapluie le garde au sec"],
  de: ["Finde heraus, was der Kunde braucht, und biete ihm etwas an.", "Frag den Kunden", "Biete eine Kappe an", "Biete einen Regenschirm an", "Er möchte trocken bleiben", "Er wird noch nass. Versuch es noch mal.", "Der Schirm hält ihn trocken"],
  it: ["Scopri che cosa serve al cliente, poi proponi un oggetto.", "Chiedi al cliente", "Offri un berretto", "Offri un ombrello", "Vuole ripararsi dalla pioggia", "Si bagna ancora. Riprova.", "L’ombrello lo ripara dalla pioggia"],
  pt: ["Descobre de que precisa o cliente e oferece um objeto.", "Pergunta ao cliente", "Oferece um boné", "Oferece um guarda-chuva", "Quer proteger-se da chuva", "Continua a molhar-se. Tenta de novo.", "O guarda-chuva protege-o da chuva"],
  nl: ["Ontdek wat de klant nodig heeft en bied iets aan.", "Vraag het de klant", "Bied een pet aan", "Bied een paraplu aan", "De klant wil droog blijven", "De klant wordt nog nat. Probeer opnieuw.", "De paraplu houdt de klant droog"],
  pl: ["Dowiedz się, czego potrzebuje klient, i zaproponuj przedmiot.", "Zapytaj klienta", "Zaproponuj czapkę", "Zaproponuj parasol", "Klient chce się osłonić przed deszczem", "Klient wciąż moknie. Spróbuj ponownie.", "Parasol chroni klienta przed deszczem"],
};

export function ExplorerCustomerChallenge({ locale, onComplete }: { locale: string; onComplete: () => void }) {
  const [stage, setStage] = useState<"ask" | "need" | "retry" | "served">("ask");
  const [prompt, ask, cap, umbrella, need, retry, served] = COPY[locale] ?? COPY.en!;
  return (
    <section data-explorer-customer={stage} aria-label={prompt} className="mt-sm grid gap-sm text-center">
      <div className="flex justify-center"><ReadAloudButton text={prompt} uiLocale={explorerSpeechLang()} /></div>
      <div role="status" className="min-h-16 text-4xl">
        <span aria-hidden="true">{stage === "served" ? "☂️🙂 ✓" : stage === "retry" ? "🌧️🧢💧 ↻" : stage === "need" ? "🧑💭🌧️" : "🧑"}</span>
        <span className="sr-only">{stage === "served" ? served : stage === "retry" ? retry : stage === "need" ? need : ""}</span>
      </div>
      {stage === "ask" ? (
        <button type="button" data-customer-ask aria-label={ask} onClick={() => setStage("need")}
          className="min-h-20 rounded-2xl border-2 border-teal bg-white text-4xl"><span aria-hidden="true">💬?</span></button>
      ) : (
        <div className="grid grid-cols-2 gap-xs">
          <button type="button" data-customer-offer="cap" aria-label={cap} disabled={stage === "served"} onClick={() => setStage("retry")}
            className="min-h-20 rounded-2xl border-2 border-teal bg-white text-4xl disabled:opacity-50"><span aria-hidden="true">🧢 → 🧑</span></button>
          <button type="button" data-customer-offer="umbrella" aria-label={umbrella} disabled={stage === "served"}
            onClick={() => { setStage("served"); onComplete(); }}
            className="min-h-20 rounded-2xl border-2 border-teal bg-white text-4xl disabled:opacity-50"><span aria-hidden="true">☂️ → 🧑</span></button>
        </div>
      )}
    </section>
  );
}
