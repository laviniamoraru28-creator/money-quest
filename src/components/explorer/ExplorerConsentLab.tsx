"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["Your friend wants to share your picture. You want to keep it private.", "Say no", "Ask an adult for help", "Your picture stays private.", "Next scene", "Ask before sharing your friend’s picture.", "Your friend said no.", "Keep the picture private", "Try to share it", "Your friend still says no. The picture has not been shared.", "You respected your friend’s choice."],
  ro: ["Prietenul tău vrea să distribuie poza ta. Tu vrei să rămână privată.", "Spune nu", "Cere ajutorul unui adult", "Poza ta rămâne privată.", "Scena următoare", "Întreabă înainte să distribui poza prietenului.", "Prietenul tău a spus nu.", "Păstrează poza privată", "Încearcă să distribui poza", "Prietenul tău spune în continuare nu. Poza nu a fost distribuită.", "Ai respectat alegerea prietenului."],
  es: ["Tu amigo quiere compartir tu foto. Tú quieres mantenerla en privado.", "Di que no", "Pide ayuda a un adulto", "Tu foto sigue siendo privada.", "Siguiente escena", "Pregunta antes de compartir la foto de tu amigo.", "Tu amigo ha dicho que no.", "Mantén la foto en privado", "Intenta compartirla", "Tu amigo sigue diciendo que no. La foto no se ha compartido.", "Has respetado la decisión de tu amigo."],
  fr: ["Ton ami veut partager ta photo. Tu veux la garder privée.", "Dis non", "Demande l’aide d’un adulte", "Ta photo reste privée.", "Scène suivante", "Demande avant de partager la photo de ton ami.", "Ton ami a dit non.", "Garde la photo privée", "Essaie de la partager", "Ton ami dit toujours non. La photo n’a pas été partagée.", "Tu as respecté le choix de ton ami."],
  de: ["Dein Freund möchte dein Foto teilen. Du möchtest es privat halten.", "Sag Nein", "Bitte einen Erwachsenen um Hilfe", "Dein Foto bleibt privat.", "Nächste Szene", "Frag, bevor du das Foto deines Freundes teilst.", "Dein Freund hat Nein gesagt.", "Halte das Foto privat", "Versuche, es zu teilen", "Dein Freund sagt weiterhin Nein. Das Foto wurde nicht geteilt.", "Du hast die Entscheidung deines Freundes respektiert."],
  it: ["Il tuo amico vuole condividere la tua foto. Tu vuoi tenerla privata.", "Dì di no", "Chiedi aiuto a un adulto", "La tua foto resta privata.", "Scena successiva", "Chiedi prima di condividere la foto del tuo amico.", "Il tuo amico ha detto di no.", "Tieni la foto privata", "Prova a condividerla", "Il tuo amico dice ancora di no. La foto non è stata condivisa.", "Hai rispettato la scelta del tuo amico."],
  pt: ["O teu amigo quer partilhar a tua foto. Tu queres mantê-la privada.", "Diz não", "Pede ajuda a um adulto", "A tua foto fica privada.", "Cena seguinte", "Pergunta antes de partilhar a foto do teu amigo.", "O teu amigo disse não.", "Mantém a foto privada", "Tenta partilhá-la", "O teu amigo continua a dizer não. A foto não foi partilhada.", "Respeitaste a escolha do teu amigo."],
  nl: ["Je vriend wil jouw foto delen. Jij wilt de foto privé houden.", "Zeg nee", "Vraag een volwassene om hulp", "Jouw foto blijft privé.", "Volgende scène", "Vraag het voordat je de foto van je vriend deelt.", "Je vriend zei nee.", "Houd de foto privé", "Probeer de foto te delen", "Je vriend zegt nog steeds nee. De foto is niet gedeeld.", "Je hebt de keuze van je vriend gerespecteerd."],
  pl: ["Twój kolega chce udostępnić twoje zdjęcie. Chcesz zachować je dla siebie.", "Powiedz nie", "Poproś dorosłego o pomoc", "Twoje zdjęcie pozostaje prywatne.", "Następna scena", "Zapytaj, zanim udostępnisz zdjęcie kolegi.", "Twój kolega powiedział nie.", "Zachowaj prywatność zdjęcia", "Spróbuj je udostępnić", "Twój kolega nadal mówi nie. Zdjęcie nie zostało udostępnione.", "Szanujesz wybór swojego kolegi."],
};

type Phase = "request" | "private" | "ask" | "refused" | "blocked" | "done";
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerConsentLab({locale, speechLocale, onComplete}: {locale: Locale; speechLocale: string; onComplete: () => void}) {
  const [request, no, help, kept, next, ask, refused, keep, share, blocked, success] = copy[locale];
  const [phase, setPhase] = useState<Phase>("request");
  const [askedAdult, setAskedAdult] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(phase);
  const prompt = {request, private: kept, ask, refused, blocked, done: success}[phase];
  const preview = {
    request: "👧 📱 ❔ 🧒", private: askedAdult ? "🧒 🤝 🧑 🔒" : "🧒 ✋ 🔒",
    ask: "🧒 📱 ❔ 👧", refused: "👧 ✋ 🚫", blocked: "📱 🚫 ✋", done: "👧 🤝 🔒",
  }[phase];
  useEffect(() => {
    if (previous.current === phase) return;
    previous.current = phase;
    scene.current?.querySelector<HTMLElement>(phase === "done" ? "[role=status]" : "[data-consent-action]")?.focus();
  }, [phase]);

  return (
    <section ref={scene} aria-label={prompt} data-explorer-consent={phase} className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div data-consent-picture aria-hidden="true" className="rounded-xl border border-teal/30 bg-fog p-3 text-4xl">{preview}</div>
      {phase === "request" && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={tile} data-consent-action="no" aria-label={no} onClick={() => setPhase("private")}>✋</button>
          <button type="button" className={tile} data-consent-action="help" aria-label={help} onClick={() => {setAskedAdult(true); setPhase("private");}}>🙋 🤝</button>
        </div>
      )}
      {phase === "private" && <button type="button" className={tile} data-consent-action="next" aria-label={next} onClick={() => setPhase("ask")}>→</button>}
      {phase === "ask" && <button type="button" className={tile} data-consent-action="ask" aria-label={ask} onClick={() => setPhase("refused")}>📱 ❔</button>}
      {(phase === "refused" || phase === "blocked") && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={tile} data-consent-action="keep" aria-label={keep} onClick={() => {setPhase("done"); onComplete();}}>🔒</button>
          {phase === "refused" && <button type="button" className={tile} data-consent-action="share" aria-label={share} onClick={() => setPhase("blocked")}>📤</button>}
        </div>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{phase === "done" ? "✓" : ""}</span>
        <span className="sr-only">{phase === "request" || phase === "ask" ? "" : prompt}</span>
      </p>
    </section>
  );
}
