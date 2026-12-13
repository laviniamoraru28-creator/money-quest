"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import type {ReactNode} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

type Method = "coins" | "banknote" | "card" | "phone" | "account";

type Props = {
  labels: Record<Method, string>;
  picture: (method: Method) => ReactNode;
  speechLocale: string;
  onAdvance?: () => void;
};

const rounds = [
  {id: "terminal", choices: ["banknote", "card", "coins"], answer: "card"},
  {id: "balance", choices: ["phone", "account", "card"], answer: "account"},
] as const;

export function ExplorerPaymentChoice({labels, picture, speechLocale, onAdvance}: Props) {
  const t = useTranslations("explorerPaymentLab");
  const [step, setStep] = useState(0);
  const [selection, setSelection] = useState<Method | null>(null);
  const round = rounds[step]!;
  const correct = selection === round.answer;
  const feedback = selection ? t(correct ? round.id + "Success" : round.id + "Hint") : "";
  const prompt = t(round.id);
  const another = step + 1 < rounds.length;

  return (
    <section data-explorer-payment-choice className="rounded-3xl border border-teal/20 bg-white p-4 md:p-6">
      <h2 className="text-xl font-bold">{prompt}</h2>
      <ReadAloudButton text={[prompt, feedback].filter(Boolean).join(" ")} uiLocale={speechLocale} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {round.choices.map(method => (
          <button type="button" key={method} onClick={() => setSelection(method)}
            aria-pressed={selection === method}
            className="min-h-32 rounded-2xl border-2 border-teal/30 p-3 aria-pressed:border-teal aria-pressed:bg-teal/10">
            {picture(method)}
            <span className="block text-lg font-bold">{labels[method]}</span>
          </button>
        ))}
      </div>
      <p role="status" className="mt-3 text-lg">{feedback}</p>
      {correct && <button type="button" className="mt-3 min-h-12 rounded-xl border-2 border-teal px-4"
        onClick={() => {if (!another && onAdvance) {onAdvance(); return;} setSelection(null); setStep(another ? step + 1 : 0);}}>
        {t(another || onAdvance ? "next" : "again")}
      </button>}
    </section>
  );
}
