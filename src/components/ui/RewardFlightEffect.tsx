"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "next-intl";
import { rewardLabels } from "@/content/reward-labels";
import { useAccessibilityPrefs } from "@/lib/accessibility/use-accessibility-preferences";

type RewardFlight =
  | { kind: "star"; amount: number; key: number; x: number; y: number }
  | { kind: "badge"; badgeId: string; key: number; x: number; y: number };

type PendingReward =
  | Omit<Extract<RewardFlight, { kind: "star" }>, "key">
  | Omit<Extract<RewardFlight, { kind: "badge" }>, "key">;

type FlightStyle = CSSProperties & {
  "--reward-x": string;
  "--reward-y": string;
};

function targetOffset(selector: string): { x: number; y: number } {
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) return { x: 0, y: -96 };
  const rect = target.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2 - window.innerWidth / 2,
    y: rect.top + rect.height / 2 - window.innerHeight / 2,
  };
}

export function RewardFlightEffect() {
  const [reward, setReward] = useState<RewardFlight | null>(null);
  const sequence = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const locale = useLocale();
  const labels = rewardLabels[locale] ?? rewardLabels.en!;
  const { reducedMotion } = useAccessibilityPrefs();

  useEffect(() => {
    const show = (next: PendingReward) => {
      sequence.current += 1;
      setReward({ ...next, key: sequence.current } as RewardFlight);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setReward(null), reducedMotion ? 1200 : 1800);
    };
    const receiveStar = (event: Event) => {
      const amount = (event as CustomEvent<{ amount?: number }>).detail?.amount;
      if (!Number.isSafeInteger(amount) || (amount ?? 0) <= 0) return;
      show({ kind: "star", amount: amount as number, ...targetOffset("[data-adventure-hud]") });
    };
    const receiveBadge = (event: Event) => {
      const badgeId = (event as CustomEvent<{ badgeId?: string }>).detail?.badgeId;
      if (typeof badgeId !== "string" || !badgeId.trim()) return;
      show({ kind: "badge", badgeId, ...targetOffset("[data-rewards-trigger]") });
    };
    window.addEventListener("moneyquest-star-award", receiveStar);
    window.addEventListener("moneyquest-badge-award", receiveBadge);
    return () => {
      window.removeEventListener("moneyquest-star-award", receiveStar);
      window.removeEventListener("moneyquest-badge-award", receiveBadge);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [reducedMotion]);

  if (!reward) return <div data-reward-flight-listener className="hidden" />;
  const announcement = reward.kind === "star"
    ? `${labels[0]}: +${reward.amount}`
    : `${labels[1]}: ${labels[7]}`;
  const style: FlightStyle = {
    "--reward-x": `${reward.x}px`,
    "--reward-y": `${reward.y}px`,
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-50" aria-live="polite" aria-atomic="true">
      <div
        key={reward.key}
        data-reward-flight={reward.kind}
        data-reward-id={reward.kind === "badge" ? reward.badgeId : undefined}
        data-reduced-motion={reducedMotion ? "true" : "false"}
        data-reward-target-found={reward.kind === "badge" && (reward.x !== 0 || reward.y !== -96) ? "true" : "false"}
        className="mq-reward-flight absolute left-1/2 top-1/2 grid min-h-16 min-w-16 place-items-center rounded-full border-2 border-gold bg-white/95 p-3 text-center text-teal-text shadow-floating"
        style={style}
        role="status"
      >
        <span aria-hidden="true" className="text-4xl">
          {reward.kind === "star" ? "🌟" : "🏆"}
        </span>
        {reward.kind === "star" && <span aria-hidden="true" className="text-sm font-bold">+{reward.amount}</span>}
        <span className="sr-only">{announcement}</span>
      </div>
    </div>
  );
}
