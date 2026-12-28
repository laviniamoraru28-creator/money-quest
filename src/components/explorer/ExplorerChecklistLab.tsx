"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const pictures = {book: "📕", pencil: "✏️", apple: "🍎", water: "💧", toy: "🧸"};
type Item = keyof typeof pictures;
type Copy = readonly [string, string, string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["Use the picture list to pack for school.", "Use the new list to pack for a picnic.", "That isn’t on this list. Look again.", "Try the next list", "Both bags are ready!", "Book", "Pencil", "Apple", "Water", "Toy"],
  ro: ["Pregătește ghiozdanul după lista cu imagini.", "Pregătește geanta pentru picnic după lista nouă.", "Obiectul nu e pe lista asta. Uită-te din nou.", "Încearcă lista următoare", "Ambele genți sunt gata!", "Carte", "Creion", "Măr", "Apă", "Jucărie"],
  es: ["Usa la lista de dibujos para preparar la mochila.", "Usa la nueva lista para preparar el pícnic.", "No está en esta lista. Mira otra vez.", "Prueba la siguiente lista", "¡Las dos bolsas están listas!", "Libro", "Lápiz", "Manzana", "Agua", "Juguete"],
  fr: ["Prépare ton sac d’école avec la liste illustrée.", "Prépare le sac du pique-nique avec la nouvelle liste.", "Cet objet n’est pas sur la liste. Regarde encore.", "Essaie la liste suivante", "Les deux sacs sont prêts !", "Livre", "Crayon", "Pomme", "Eau", "Jouet"],
  de: ["Pack die Schultasche mit der Bilderliste.", "Pack die Picknicktasche mit der neuen Liste.", "Das steht nicht auf dieser Liste. Schau noch mal.", "Probiere die nächste Liste", "Beide Taschen sind fertig!", "Buch", "Stift", "Apfel", "Wasser", "Spielzeug"],
  it: ["Prepara lo zaino di scuola con la lista illustrata.", "Prepara la borsa da picnic con la nuova lista.", "Questo oggetto non è nella lista. Guarda di nuovo.", "Prova la lista successiva", "Entrambe le borse sono pronte!", "Libro", "Matita", "Mela", "Acqua", "Giocattolo"],
  pt: ["Prepara a mochila da escola com a lista de imagens.", "Prepara a mala do piquenique com a nova lista.", "Isso não está na lista. Vê outra vez.", "Experimenta a lista seguinte", "As duas malas estão prontas!", "Livro", "Lápis", "Maçã", "Água", "Brinquedo"],
  nl: ["Pak je schooltas in met de lijst met plaatjes.", "Pak de picknicktas in met de nieuwe lijst.", "Dat staat niet op deze lijst. Kijk nog eens.", "Probeer de volgende lijst", "Beide tassen zijn klaar!", "Boek", "Potlood", "Appel", "Water", "Speelgoed"],
  pl: ["Spakuj plecak do szkoły według listy obrazkowej.", "Spakuj torbę na piknik według nowej listy.", "Tego nie ma na liście. Spójrz jeszcze raz.", "Wypróbuj następną listę", "Obie torby są gotowe!", "Książka", "Ołówek", "Jabłko", "Woda", "Zabawka"],
};

const rounds: readonly {icon: string; needed: readonly Item[]; options: readonly Item[]}[] = [
  {icon: "🏫", needed: ["book", "pencil"], options: ["toy", "pencil", "book"]},
  {icon: "🧺", needed: ["apple", "water"], options: ["apple", "book", "water"]},
];
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal disabled:opacity-60";

export function ExplorerChecklistLab({locale, speechLocale, onComplete}: {
  locale: Locale; speechLocale: string; onComplete: () => void;
}) {
  const [school, picnic, retry, next, done, book, pencil, apple, water, toy] = copy[locale];
  const labels = {book, pencil, apple, water, toy};
  const [round, setRound] = useState(0);
  const [packed, setPacked] = useState<Item[]>([]);
  const [mistake, setMistake] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const model = rounds[round]!;
  const ready = packed.length === model.needed.length;
  const finished = ready && round === 1;
  const prompt = finished ? done : ready ? next : mistake ? retry : round === 0 ? school : picnic;

  useEffect(() => {
    if (!ready && packed.length === 0 && round === 0) return;
    const selector = finished ? "[role=status]" : ready ? "[data-checklist-next]" : "[data-checklist-item]:not(:disabled)";
    scene.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [finished, ready, packed.length, round]);

  function pack(item: Item) {
    if (!model.needed.includes(item)) {
      setMistake(true);
      return;
    }
    setMistake(false);
    setPacked([...packed, item]);
    if (round === 1 && packed.length + 1 === model.needed.length) onComplete();
  }

  return (
    <section ref={scene} data-explorer-checklist={finished ? "done" : round} aria-label={prompt}
      className="mt-4 grid min-w-0 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div className="rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
        <span aria-hidden="true">{model.icon} 🎒</span>
        <ul aria-label={round === 0 ? school : picnic} className="mt-2 flex justify-center gap-4 text-2xl">
          {model.needed.map(item => (
            <li key={item} data-checklist-target={item} data-packed={packed.includes(item)}>
              <span className="sr-only">{labels[item]}</span>
              <span aria-hidden="true">{pictures[item]} {packed.includes(item) ? "✓" : "□"}</span>
            </li>
          ))}
        </ul>
      </div>
      {!ready && (
        <div className="grid grid-cols-3 gap-2">
          {model.options.map(item => (
            <button key={item} type="button" className={tile} data-checklist-item={item}
              aria-label={labels[item]} disabled={packed.includes(item)} onClick={() => pack(item)}>{pictures[item]}</button>
          ))}
        </div>
      )}
      {ready && !finished && <button type="button" className={tile} data-checklist-next aria-label={next}
        onClick={() => {setPacked([]); setRound(1);}}>🧺 →</button>}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{finished ? "✓" : mistake ? "↻" : ""}</span>
        <span className="sr-only">{finished || mistake ? prompt : ""}</span>
      </p>
    </section>
  );
}
