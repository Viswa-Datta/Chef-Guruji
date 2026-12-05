"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Timer, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeaker } from "@/hooks/use-speaker";
import { formatClock, type useTimers } from "@/hooks/use-timers";
import type { Recipe } from "@/lib/schemas";
import { cn, formatQuantity } from "@/lib/utils";

/** Full-screen, one step at a time, big text, read aloud: for when your hands are covered in atta. */
export function CookMode({
  recipe,
  factor,
  timers,
  onClose,
}: {
  recipe: Recipe;
  factor: number;
  timers: ReturnType<typeof useTimers>;
  onClose: () => void;
}) {
  const [i, setI] = useState(-1); // -1 = gather ingredients
  const [voice, setVoice] = useState(true);
  const { speak, stop } = useSpeaker();
  const step = i >= 0 ? recipe.steps[i] : null;
  const last = recipe.steps.length - 1;

  useEffect(() => {
    if (!voice) return;
    // Only re-read when the step changes, not on every timer tick.
    if (step) speak(`Step ${i + 1}. ${step.instruction}${step.tip ? ` Tip: ${step.tip}` : ""}`);
    else speak(`Let's make ${recipe.title}. First, gather your ingredients.`);
  }, [i, voice, step, recipe.title, speak]);

  // Keyboard: arrows to move, Escape to leave. The screen also stays awake while cooking.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((x) => Math.min(last, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(-1, x - 1));
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    let lock: WakeLockSentinel | null = null;
    navigator.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      lock?.release().catch(() => {});
      document.body.style.overflow = "";
    };
  }, [last, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`Cook mode: ${recipe.title}`} className="fixed inset-0 z-50 bg-paper flex flex-col">
      <header className="flex items-center gap-3 px-5 py-4 border-b border-line bg-surface">
        <div className="flex-1 min-w-0">
          <div className="font-bold truncate">{recipe.title}</div>
          <div className="text-sm text-muted">{step ? `Step ${i + 1} of ${recipe.steps.length}` : "Get ready"}</div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (voice) stop();
            setVoice(!voice);
          }}
          aria-pressed={voice}
        >
          {voice ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          <span className="hidden sm:inline">{voice ? "Reading aloud" : "Muted"}</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label="Leave cook mode">
          <X className="size-5" />
        </Button>
      </header>

      <div className="h-1.5 bg-line" aria-hidden>
        <div className="h-full bg-accent transition-all" style={{ width: `${((i + 1) / recipe.steps.length) * 100}%` }} />
      </div>

      <main className="flex-1 overflow-y-auto px-6 py-10 sm:px-16">
        <div className="max-w-3xl mx-auto">
          {step ? (
            <>
              <div className="text-accent font-bold text-lg">Step {i + 1}</div>
              <p className="mt-3 font-serif text-[1.75rem] sm:text-[2.25rem] leading-snug">{step.instruction}</p>
              {step.tip && <p className="mt-5 font-serif italic text-xl text-muted">{step.tip}</p>}
              {step.minutes > 0 && (
                <Button size="lg" variant="secondary" className="mt-8" onClick={() => timers.start(`Step ${i + 1}`, step.minutes)}>
                  <Timer className="size-5" aria-hidden /> Start {step.minutes} min timer
                </Button>
              )}
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold tracking-tight">Gather everything first</h2>
              <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2 text-xl font-serif">
                {recipe.ingredients.map((ing, k) => (
                  <li key={k}>
                    {ing.quantity ? (
                      <span className="font-sans font-semibold">{`${formatQuantity(ing.quantity, factor)} ${ing.unit}`.trim()} </span>
                    ) : null}
                    {ing.name}
                    {!ing.quantity && <span className="text-muted">, to taste</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </main>

      {timers.timers.length > 0 && (
        <div className="px-6 py-3 flex flex-wrap gap-2 justify-center border-t border-line bg-surface" role="status" aria-live="polite">
          {timers.timers.map((t) => (
            <button
              key={t.id}
              onClick={() => timers.cancel(t.id)}
              className={cn(
                "rounded-full px-5 py-2.5 text-lg font-bold tabular-nums",
                t.done ? "bg-chili text-white animate-pulse" : "bg-turmeric-soft",
              )}
            >
              {t.label}: {t.done ? "done!" : formatClock(t.endsAt - timers.now)}
            </button>
          ))}
        </div>
      )}

      <footer className="flex items-center justify-between gap-3 px-5 py-4 border-t border-line bg-surface">
        <Button size="lg" variant="secondary" onClick={() => setI((x) => Math.max(-1, x - 1))} disabled={i < 0}>
          <ChevronLeft className="size-5" aria-hidden /> Back
        </Button>
        {i < last ? (
          <Button size="lg" onClick={() => setI((x) => x + 1)}>
            {i < 0 ? "Start step 1" : "Next step"} <ChevronRight className="size-5" aria-hidden />
          </Button>
        ) : (
          <Button size="lg" onClick={onClose}>
            Done, enjoy!
          </Button>
        )}
      </footer>
    </div>
  );
}
