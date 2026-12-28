"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["Make one bookmark to try.", "Make a short bookmark", "Make a long bookmark", "Put it in the book and close it.", "I can’t see it. Try a longer bookmark.", "I can see it! Open the book there.", "Make another sample", "Open at the bookmark", "The bookmark helped us find the page."],
  ro: ["Fă un semn de carte ca să-l testezi.", "Fă un semn de carte scurt", "Fă un semn de carte lung", "Pune-l în carte și închide cartea.", "Nu-l văd. Încearcă un semn mai lung.", "Îl văd! Deschide cartea acolo.", "Fă alt semn de probă", "Deschide cartea la semn", "Semnul ne-a ajutat să găsim pagina."],
  es: ["Haz un marcapáginas para probarlo.", "Haz un marcapáginas corto", "Haz un marcapáginas largo", "Ponlo en el libro y ciérralo.", "No lo veo. Prueba uno más largo.", "¡Lo veo! Abre el libro por ahí.", "Haz otra muestra", "Abre por el marcapáginas", "El marcapáginas nos ayudó a encontrar la página."],
  fr: ["Fabrique un marque-page pour l’essayer.", "Fais un marque-page court", "Fais un marque-page long", "Glisse-le dans le livre et ferme-le.", "Je ne le vois pas. Essaie un marque-page plus long.", "Je le vois ! Ouvre le livre à cet endroit.", "Fais un autre modèle", "Ouvre le livre au marque-page", "Le marque-page nous a aidés à retrouver la page."],
  de: ["Bastle ein Lesezeichen zum Ausprobieren.", "Bastle ein kurzes Lesezeichen", "Bastle ein langes Lesezeichen", "Lege es ins Buch und klappe es zu.", "Ich sehe es nicht. Probiere ein längeres.", "Ich sehe es! Öffne das Buch dort.", "Bastle ein neues Muster", "Öffne das Buch am Lesezeichen", "Mit dem Lesezeichen haben wir die Seite gefunden."],
  it: ["Crea un segnalibro da provare.", "Crea un segnalibro corto", "Crea un segnalibro lungo", "Mettilo nel libro e chiudilo.", "Non lo vedo. Provane uno più lungo.", "Lo vedo! Apri il libro lì.", "Crea un altro campione", "Apri il libro al segnalibro", "Il segnalibro ci ha aiutato a ritrovare la pagina."],
  pt: ["Faz um marcador de livros para experimentar.", "Faz um marcador curto", "Faz um marcador comprido", "Põe o marcador no livro e fecha-o.", "Não o vejo. Experimenta um mais comprido.", "Já o vejo! Abre o livro nessa página.", "Faz outra amostra", "Abre o livro no marcador", "O marcador ajudou-nos a encontrar a página."],
  nl: ["Maak één boekenlegger om te proberen.", "Maak een korte boekenlegger", "Maak een lange boekenlegger", "Leg hem in het boek en doe het dicht.", "Ik zie hem niet. Probeer een langere.", "Ik zie hem! Sla het boek daar open.", "Maak nog een proefmodel", "Sla het boek open bij de boekenlegger", "Met de boekenlegger vonden we de bladzijde."],
  pl: ["Zrób jedną zakładkę na próbę.", "Zrób krótką zakładkę", "Zrób długą zakładkę", "Włóż ją do książki i zamknij książkę.", "Nie widzę jej. Wypróbuj dłuższą.", "Widzę ją! Otwórz książkę w tym miejscu.", "Zrób kolejną próbkę", "Otwórz książkę przy zakładce", "Zakładka pomogła nam znaleźć stronę."],
};
type Size = "short" | "long";
type Stage = "make" | "sample" | "closed" | "done";
const sizes = ["short", "long"] as const;
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";
const ribbon = "inline-block w-4 rounded-sm border-2 border-ink bg-gold align-middle";

export function ExplorerBookmarkLab({locale, speechLocale, onComplete}: {
  locale: Locale; speechLocale: string; onComplete: () => void;
}) {
  const [make, short, long, test, hidden, visible, again, open, found] = copy[locale];
  const [size, setSize] = useState<Size>("short");
  const [stage, setStage] = useState<Stage>("make");
  const section = useRef<HTMLElement>(null);
  const previous = useRef(stage);
  const hiddenSample = stage === "closed" && size === "short";
  const prompt = {make, sample: test, closed: hiddenSample ? hidden : visible, done: found}[stage];

  useEffect(() => {
    if (previous.current === stage) return;
    previous.current = stage;
    section.current?.querySelector<HTMLElement>(stage === "done" ? "[role=status]" : "[data-bookmark-action]")?.focus();
  }, [stage]);

  return (
    <section ref={section} data-explorer-bookmark={stage} aria-label={prompt} className="mt-4 grid min-w-0 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div role="img" aria-label={prompt} className="grid min-h-20 place-items-center rounded-xl border border-teal/30 bg-fog p-2 text-4xl">
        <div className="flex items-center gap-2" aria-hidden="true">
          {stage === "make" ? "✂️ 📄" : stage === "closed" ? "📕" : "📖"}
          {stage !== "make" && !hiddenSample && (
            <span data-bookmark-strip={size} className={`${ribbon} ${size === "short" ? "h-5" : "h-11"}`}/>
          )}
          {stage === "closed" && <span>{hiddenSample ? "🤔" : "🙂"}</span>}
        </div>
      </div>
      {stage === "make" && (
        <div className="grid grid-cols-2 gap-2">
          {sizes.map(option => (
            <button key={option} type="button" className={tile} data-bookmark-action={option}
              aria-label={option === "short" ? short : long} onClick={() => {setSize(option); setStage("sample");}}>
              <span aria-hidden="true" className={`${ribbon} ${option === "short" ? "h-5" : "h-11"}`}/>
            </button>
          ))}
        </div>
      )}
      {stage === "sample" && <button type="button" className={tile} data-bookmark-action="test" aria-label={test} onClick={() => setStage("closed")}>📖 → 📕</button>}
      {stage === "closed" && (hiddenSample ? (
        <button type="button" className={tile} data-bookmark-action="retry" aria-label={again} onClick={() => setStage("make")}>✂️ ↻</button>
      ) : (
        <button type="button" className={tile} data-bookmark-action="open" aria-label={open} onClick={() => {setStage("done"); onComplete();}}>📕 → 📖</button>
      ))}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{hiddenSample ? "↻" : stage === "done" ? "✓" : ""}</span>
        <span className="sr-only">{stage === "closed" || stage === "done" ? prompt : ""}</span>
      </p>
    </section>
  );
}
