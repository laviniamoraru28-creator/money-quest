"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["A game message wants your password for a prize.", "Look at the prize", "Keep the password locked. Close the message.", "Close the message", "Ask a grown-up you trust for help.", "Get help", "The message is closed and your password stayed private."],
  ro: ["Un mesaj din joc îți cere parola pentru un premiu.", "Uită-te la premiu", "Ține parola sub cheie. Închide mesajul.", "Închide mesajul", "Cere ajutor unui adult de încredere.", "Cere ajutor", "Ai închis mesajul și ai păstrat parola secretă."],
  es: ["Un mensaje del juego pide tu contraseña a cambio de un premio.", "Mira el premio", "Guarda tu contraseña. Cierra el mensaje.", "Cierra el mensaje", "Pide ayuda a una persona adulta de confianza.", "Pide ayuda", "El mensaje está cerrado y tu contraseña sigue siendo privada."],
  fr: ["Un message du jeu te demande ton mot de passe en échange d’un prix.", "Regarde le prix", "Garde ton mot de passe secret. Ferme le message.", "Ferme le message", "Demande de l’aide à un adulte de confiance.", "Demande de l’aide", "Le message est fermé et ton mot de passe est resté secret."],
  de: ["Eine Nachricht im Spiel verlangt dein Passwort für einen Preis.", "Schau den Preis an", "Halte dein Passwort geheim. Schließe die Nachricht.", "Schließe die Nachricht", "Bitte einen Erwachsenen, dem du vertraust, um Hilfe.", "Hol dir Hilfe", "Die Nachricht ist geschlossen und dein Passwort bleibt geheim."],
  it: ["Un messaggio nel gioco chiede la tua password in cambio di un premio.", "Guarda il premio", "Tieni segreta la password. Chiudi il messaggio.", "Chiudi il messaggio", "Chiedi aiuto a un adulto di cui ti fidi.", "Chiedi aiuto", "Il messaggio è chiuso e la tua password è rimasta segreta."],
  pt: ["Uma mensagem no jogo pede a tua palavra-passe em troca de um prémio.", "Vê o prémio", "Mantém a palavra-passe em segredo. Fecha a mensagem.", "Fecha a mensagem", "Pede ajuda a um adulto em quem confias.", "Pede ajuda", "A mensagem foi fechada e a tua palavra-passe ficou em segredo."],
  nl: ["Een bericht in het spel vraagt om je wachtwoord in ruil voor een prijs.", "Bekijk de prijs", "Houd je wachtwoord geheim. Sluit het bericht.", "Sluit het bericht", "Vraag hulp aan een volwassene die je vertrouwt.", "Vraag hulp", "Het bericht is dicht en je wachtwoord is geheim gebleven."],
  pl: ["Wiadomość w grze prosi o hasło w zamian za nagrodę.", "Zobacz nagrodę", "Zachowaj hasło w tajemnicy. Zamknij wiadomość.", "Zamknij wiadomość", "Poproś o pomoc zaufaną osobę dorosłą.", "Poproś o pomoc", "Wiadomość jest zamknięta, a hasło pozostało tajemnicą."],
};

type Stage = "request" | "closed" | "done";
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerPrivacyLab({locale, speechLocale, onComplete}: {
  locale: Locale; speechLocale: string; onComplete: () => void;
}) {
  const [request, look, protect, close, adult, help, done] = copy[locale];
  const [stage, setStage] = useState<Stage>("request");
  const [hint, setHint] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(stage);
  const prompt = {request: hint ? protect : request, closed: adult, done}[stage];

  useEffect(() => {
    if (previous.current === stage) return;
    previous.current = stage;
    scene.current?.querySelector<HTMLElement>(stage === "done" ? "[role=status]" : "[data-privacy-action]")?.focus();
  }, [stage]);

  return (
    <section ref={scene} data-explorer-privacy={stage} aria-label={prompt} className="mt-4 grid min-w-0 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      {stage === "request" && (
        <div role="img" aria-label={request} data-privacy-message className="rounded-xl border-2 border-teal/40 bg-fog p-3 text-4xl">
          <span aria-hidden="true">🎮 💬 🎁 ⇄ 🔑</span>
        </div>
      )}
      <div role="img" aria-label={stage === "done" ? done : protect} data-privacy-lock className="rounded-xl border border-teal/30 bg-cream p-2 text-4xl">
        <span aria-hidden="true">{stage === "done" ? "🔒 🤝" : "🔒"}</span>
      </div>
      {stage === "request" && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={tile} data-privacy-action="look" aria-label={look} onClick={() => setHint(true)}>🎁</button>
          <button type="button" className={tile} data-privacy-action="close" aria-label={close} onClick={() => {setHint(false); setStage("closed");}}>✕</button>
        </div>
      )}
      {stage === "closed" && (
        <button type="button" className={tile} data-privacy-action="help" aria-label={help}
          onClick={() => {setStage("done"); onComplete();}}>🧑 🤝</button>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{stage === "done" ? "✓" : hint ? "🔒 → ✕" : ""}</span>
        <span className="sr-only">{stage === "done" || hint ? prompt : ""}</span>
      </p>
    </section>
  );
}
