"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["You have five play coins. Choose what to buy.", "Notebook, three coins", "Toy, four coins", "That costs too much. Take one item out.", "Buy what is in the basket", "Coins left", "Basket cost", "Your basket fits your budget.", "Starting coins"],
  ro: ["Ai cinci monede de joc. Alege ce cumperi.", "Caiet, trei monede", "Jucărie, patru monede", "Costă prea mult. Scoate un obiect din coș.", "Cumpără ce ai în coș", "Monede rămase", "Costul coșului", "Ce ai ales încape în bugetul tău.", "Monede la început"],
  es: ["Tienes cinco monedas de juego. Elige qué comprar.", "Cuaderno, tres monedas", "Juguete, cuatro monedas", "Cuesta demasiado. Saca un objeto.", "Compra lo que hay en la cesta", "Monedas que quedan", "Coste de la cesta", "Tu cesta se ajusta a tu presupuesto.", "Monedas al empezar"],
  fr: ["Tu as cinq pièces de jeu. Choisis quoi acheter.", "Cahier, trois pièces", "Jouet, quatre pièces", "Ça coûte trop cher. Retire un objet.", "Achète le contenu du panier", "Pièces restantes", "Coût du panier", "Ton panier respecte ton budget.", "Pièces au départ"],
  de: ["Du hast fünf Spielmünzen. Wähle, was du kaufen willst.", "Heft, drei Münzen", "Spielzeug, vier Münzen", "Das kostet zu viel. Nimm einen Gegenstand heraus.", "Kaufe den Inhalt des Korbs", "Übrige Münzen", "Kosten für den Korb", "Dein Einkauf passt zu deinem Budget.", "Münzen am Anfang"],
  it: ["Hai cinque monete del gioco. Scegli cosa comprare.", "Quaderno, tre monete", "Giocattolo, quattro monete", "Costa troppo. Togli un oggetto.", "Compra quello che c’è nel cestino", "Monete rimaste", "Costo del cestino", "Il cestino rientra nel tuo budget.", "Monete iniziali"],
  pt: ["Tens cinco moedas de brincar. Escolhe o que comprar.", "Caderno, três moedas", "Brinquedo, quatro moedas", "Custa demasiado. Retira um objeto.", "Compra o que está no cesto", "Moedas que sobram", "Custo do cesto", "O cesto cabe no teu orçamento.", "Moedas no início"],
  nl: ["Je hebt vijf speelmunten. Kies wat je koopt.", "Schrift, drie munten", "Speelgoed, vier munten", "Dat kost te veel. Haal één ding uit je mandje.", "Koop wat in je mandje zit", "Munten over", "Kosten van je mandje", "Je mandje past binnen je budget.", "Munten aan het begin"],
  pl: ["Masz pięć monet do zabawy. Wybierz, co kupisz.", "Zeszyt, trzy monety", "Zabawka, cztery monety", "To kosztuje za dużo. Wyjmij jedną rzecz.", "Kup rzeczy z koszyka", "Monety, które zostały", "Koszt koszyka", "Zakupy mieszczą się w twoim budżecie.", "Monety na początku"],
};
const items = [
  {id:"notebook", icon:"📒", cost:3},
  {id:"toy", icon:"🧸", cost:4},
] as const;
type Item = (typeof items)[number]["id"];
const budget = 5;
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal disabled:opacity-60";

export function ExplorerBudgetLab({locale, speechLocale, onComplete}: {
  locale: Locale; speechLocale: string; onComplete: () => void;
}) {
  const [choose, notebook, toy, tooMuch, buy, left, basket, done, start] = copy[locale];
  const labels = {notebook, toy};
  const [selected, setSelected] = useState<Item[]>([]);
  const [finished, setFinished] = useState(false);
  const status = useRef<HTMLParagraphElement>(null);
  const held = items.filter(item => selected.includes(item.id));
  const total = held.reduce((sum, item) => sum + item.cost, 0);
  const over = total > budget;
  const remaining = budget - total;
  const prompt = finished ? done : over ? tooMuch : choose;

  useEffect(() => {
    if (finished) status.current?.focus();
  }, [finished]);

  return (
    <section data-explorer-budget={finished ? "done" : over ? "over" : "choose"} aria-label={prompt}
      className="mt-4 grid min-w-0 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div role="img" aria-label={`${start} ${budget}`} className="rounded-xl border border-teal/30 bg-fog p-2 text-2xl">
        <span aria-hidden="true">👛 🪙🪙🪙🪙🪙</span>
      </div>
      {!finished && (
        <div className="grid grid-cols-2 gap-2">
          {items.map(item => {
            const inBasket = selected.includes(item.id);
            return <button key={item.id} type="button" className={tile}
              data-budget-item={item.id} aria-pressed={inBasket} aria-label={labels[item.id]}
              onClick={() => setSelected(inBasket ? selected.filter(id => id !== item.id) : [...selected, item.id])}>
              <span aria-hidden="true">{item.icon} {item.cost} 🪙 {inBasket ? "✓" : "+"}</span>
            </button>;
          })}
        </div>
      )}
      <div role="img" aria-label={`${basket} ${total}`} data-budget-total={total} className="rounded-xl border border-teal/30 bg-fog p-2 text-2xl">
        <span aria-hidden="true">🧺 {held.map(item => item.icon).join(" ")} {total} 🪙 {over ? "✕" : ""}</span>
      </div>
      {!over && (
        <div role="img" aria-label={`${left} ${remaining}`} data-budget-remaining={remaining} className="rounded-xl border border-teal/30 bg-fog p-2 text-2xl">
          <span aria-hidden="true">👛 {remaining} 🪙</span>
        </div>
      )}
      {!finished && (
        <button type="button" data-budget-buy className={tile} aria-label={buy} disabled={!total || over}
          onClick={() => {setFinished(true); onComplete();}}>🧺 → ✓</button>
      )}
      <p ref={status} role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{finished ? "✓" : over ? "↻" : ""}</span>
        <span className="sr-only">{finished || over ? prompt : ""}</span>
      </p>
    </section>
  );
}
