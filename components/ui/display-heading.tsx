import React from "react";
import { ExtrudedWord } from "~/components/ui/extruded-word";
import { InView } from "~/components/ui/in-view";
import { cn } from "~/lib/utils";

/**
 * The big uppercase heading. Letters rise in one by one; words wrapped in
 * asterisks become 3D block letters: `"Selected *work*"`.
 */
export function DisplayHeading({
  text,
  as: Tag = "h2",
  dark,
  className,
}: {
  text: string;
  as?: "h1" | "h2";
  dark?: boolean;
  className?: string;
}) {
  const words = text.split(" ");
  let count = 0;

  return (
    <InView amount={0.4} data-extrude-area className={className}>
      <Tag className={cn("type-display", dark && "text-paper")}>
        {/* Split letters read badly aloud, so assistive tech gets this copy. */}
        <span className="sr-only">{text.replace(/\*/g, "")}</span>
        {words.map((word, wordIndex) => {
          const start = count;
          count += word.length;
          const extruded = /^\*(.+)\*$/.exec(word)?.[1];

          return (
            <React.Fragment key={wordIndex}>
              {extruded ? (
                <ExtrudedWord text={extruded} dark={dark} delay={start * 22} />
              ) : (
                <span aria-hidden className="display-word">
                  {Array.from(word, (char, index) => (
                    <span
                      key={index}
                      className="display-char"
                      style={{ "--i": start + index } as React.CSSProperties}
                    >
                      {char}
                    </span>
                  ))}
                </span>
              )}{" "}
            </React.Fragment>
          );
        })}
      </Tag>
    </InView>
  );
}
