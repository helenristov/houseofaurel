import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SUGGESTIONS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function PromptBar({
  initial = "",
  pending = false,
  size = "lg",
  suggestions = true,
  placeholder = "What are you dressing for?",
  onSubmit,
}: {
  initial?: string;
  pending?: boolean;
  size?: "lg" | "md";
  suggestions?: boolean;
  placeholder?: string;
  onSubmit: (prompt: string) => void;
}) {
  const [value, setValue] = useState(initial);

  function submit(next?: string) {
    const prompt = (next ?? value).trim();
    if (!prompt || pending) return;
    setValue(prompt);
    onSubmit(prompt);
  }

  return (
    <div className="w-full">
      <form
        className={cn(
          "flex items-stretch gap-2 rounded-xl border border-border bg-surface p-1.5 shadow-[0_1px_0_rgb(28_25_21_/_0.04)]",
          size === "lg" && "sm:p-2",
        )}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="sr-only" htmlFor="drape-prompt">
          What are you dressing for
        </label>
        <input
          id="drape-prompt"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "min-w-0 flex-1 bg-transparent px-3 text-fg outline-none placeholder:text-subtle",
            size === "lg" ? "h-12 text-base sm:h-14 sm:text-lg" : "h-11 text-sm",
          )}
          maxLength={280}
          autoComplete="off"
        />
        <Button type="submit" size={size === "lg" ? "lg" : "default"} disabled={pending} className="shrink-0">
          {pending ? <LoaderCircle className="size-4 animate-spin" /> : "Find"}
          {!pending && <ArrowRight className="size-4" />}
        </Button>
      </form>
      {suggestions && (
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => submit(s)}
            className="rounded-full border border-border bg-bg-elevated px-3 py-1.5 text-xs text-muted transition-colors duration-150 hover:border-fg/20 hover:text-fg"
          >
            {s}
          </button>
        ))}
      </div>
      )}
    </div>
  );
}
