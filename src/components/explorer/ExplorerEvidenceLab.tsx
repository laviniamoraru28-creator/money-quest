"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["The advert shows the car reaching the flag.", "Who made the advert?", "The toy shop made it. Try the car.", "Test the car", "Which picture matches your test?", "The car stopped before the flag.", "The car reached the flag."],
  ro: ["În reclamă, mașinuța ajunge la steag.", "Cine a făcut reclama?", "Magazinul de jucării. Încearcă mașinuța.", "Testează mașinuța", "Ce imagine arată ce ai văzut la test?", "Mașinuța s-a oprit înainte de steag.", "Mașinuța a ajuns la steag."],
  es: ["En el anuncio, el coche llega a la bandera.", "¿Quién hizo el anuncio?", "La juguetería. Prueba el coche.", "Prueba el coche", "¿Qué imagen coincide con tu prueba?", "El coche se paró antes de la bandera.", "El coche llegó a la bandera."],
  fr: ["Dans la publicité, la voiture atteint le drapeau.", "Qui a fait la publicité ?", "Le magasin de jouets. Essaie la voiture.", "Teste la voiture", "Quelle image correspond à ton essai ?", "La voiture s’est arrêtée avant le drapeau.", "La voiture a atteint le drapeau."],
  de: ["In der Werbung erreicht das Auto die Fahne.", "Wer hat die Werbung gemacht?", "Der Spielzeugladen. Probiere das Auto aus.", "Teste das Auto", "Welches Bild passt zu deinem Test?", "Das Auto hielt vor der Fahne an.", "Das Auto erreichte die Fahne."],
  it: ["Nella pubblicità l’auto arriva alla bandiera.", "Chi ha fatto la pubblicità?", "Il negozio di giocattoli. Prova l’auto.", "Prova l’auto", "Quale immagine corrisponde alla tua prova?", "L’auto si è fermata prima della bandiera.", "L’auto ha raggiunto la bandiera."],
  pt: ["No anúncio, o carro chega à bandeira.", "Quem fez o anúncio?", "A loja de brinquedos. Experimenta o carro.", "Testa o carro", "Que imagem corresponde ao teu teste?", "O carro parou antes da bandeira.", "O carro chegou à bandeira."],
  nl: ["In de reclame bereikt het autootje de vlag.", "Wie maakte de reclame?", "De speelgoedwinkel. Probeer het autootje.", "Test het autootje", "Welk plaatje past bij je test?", "Het autootje stopte vóór de vlag.", "Het autootje bereikte de vlag."],
  pl: ["W reklamie samochodzik dojeżdża do flagi.", "Kto zrobił reklamę?", "Sklep z zabawkami. Wypróbuj samochodzik.", "Wypróbuj samochodzik", "Który obrazek pasuje do wyniku próby?", "Samochodzik zatrzymał się przed flagą.", "Samochodzik dojechał do flagi."],
};

type Stage = "advert" | "source" | "tested" | "done";
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerEvidenceLab({locale, speechLocale, onComplete, retry}: {
  locale: Locale; speechLocale: string; onComplete: () => void; retry: string;
}) {
  const [advert, inspect, source, test, compare, stopped, reached] = copy[locale];
  const [stage, setStage] = useState<Stage>("advert");
  const [mistake, setMistake] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(stage);
  const tested = stage === "tested" || stage === "done";
  const prompt = {advert: advert + " " + inspect, source, tested: mistake ? retry : compare, done: stopped}[stage];

  useEffect(() => {
    if (previous.current === stage) return;
    previous.current = stage;
    scene.current?.querySelector<HTMLElement>(stage === "done" ? "[role=status]" : "[data-evidence-action]")?.focus();
  }, [stage]);

  return (
    <section ref={scene} data-explorer-evidence={stage} aria-label={prompt}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div role="img" aria-label={advert} className="rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
        <span aria-hidden="true">📣 🚗🏁</span>
      </div>
      {stage !== "advert" && (
        <div role="img" aria-label={source} data-evidence-source className="rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
          <span aria-hidden="true">🏪 → 📣</span>
        </div>
      )}
      {stage !== "advert" && (
        <div role="img" aria-label={tested ? stopped : test} className="relative mx-auto h-14 w-full max-w-xs rounded-xl border border-teal/30 bg-fog text-3xl">
          <span aria-hidden="true" data-evidence-car={tested ? "stopped" : "start"}
            className={`absolute top-2 motion-safe:transition-[left] motion-safe:duration-500 ${tested ? "left-1/2" : "left-2"}`}>🚗</span>
          <span aria-hidden="true" className="absolute right-2 top-2">🏁</span>
        </div>
      )}
      {stage === "advert" && <button type="button" className={tile} data-evidence-action="source" aria-label={inspect} onClick={() => setStage("source")}>🔍</button>}
      {stage === "source" && <button type="button" className={tile} data-evidence-action="test" aria-label={test} onClick={() => setStage("tested")}>🚗 ▶</button>}
      {stage === "tested" && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={tile} data-evidence-action="claim" aria-label={reached} onClick={() => setMistake(true)}>🚗🏁</button>
          <button type="button" className={tile} data-evidence-action="observed" aria-label={stopped}
            onClick={() => {setMistake(false); setStage("done"); onComplete();}}>🚗 · · · 🏁</button>
        </div>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{stage === "done" ? "✓" : mistake ? "✕ ↻" : ""}</span>
        <span className="sr-only">{stage === "done" || mistake ? prompt : ""}</span>
      </p>
    </section>
  );
}
