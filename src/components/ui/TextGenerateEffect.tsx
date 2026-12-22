import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/* Word-by-word fade/blur-in, done in CSS (see .reveal-word in globals.css).
   The words are visible in the server HTML; browsers with scroll-driven
   animation support animate them as the text scrolls into view. Previously
   every word started at opacity 0 and waited for framer-motion to hydrate. */
export const TextGenerateEffect = ({
  words,
  className,
  filter = true,
}: {
  words: string;
  className?: string;
  filter?: boolean;
  /** Kept for API compatibility; timing now comes from scroll position. */
  duration?: number;
}) => {
  const wordsArray = words.split(" ");

  return (
    <div className={cn("font-bold", className)}>
      <div>
        <div className="leading-[1.1]">
          <div>
            {wordsArray.map((word, idx) => (
              <span
                key={word + idx}
                className={cn("reveal-word", !filter && "reveal-word-no-blur")}
                style={{ "--i": idx } as CSSProperties}
              >
                {word}{" "}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
