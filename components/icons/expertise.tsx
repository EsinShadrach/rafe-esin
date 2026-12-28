import React from "react";

/** Line icons for the Expertise cards. Each acts out what its card is about. */
function Icon({
  left = 2.4,
  children,
}: {
  /** Where the drawing starts, so its edge lines up with the text below. */
  left?: number;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox={`${left} 0 48 48`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-full w-full overflow-visible"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** A phone whose Dynamic Island opens while notifications arrive. */
export function MobileIcon() {
  return (
    <Icon left={11.4}>
      <rect x="12" y="3" width="24" height="42" rx="5" />
      <rect
        x="16.5"
        y="7"
        width="15"
        height="4.5"
        rx="2.25"
        fill="currentColor"
        stroke="none"
        className="icon-island"
      />
      <path d="M17 20h14" pathLength={1} className="icon-draw" />
      <path
        d="M17 26h10"
        pathLength={1}
        className="icon-draw"
        style={{ "--delay": "0.25s" } as React.CSSProperties}
      />
      <path d="M21 40h6" />
    </Icon>
  );
}

/** A browser window with a cursor that goes over and clicks. */
export function WebIcon() {
  return (
    <Icon>
      <rect x="3" y="7" width="42" height="34" rx="3" />
      <path d="M3 15h42M8 11h.01M12 11h.01M16 11h.01" />
      <rect x="10" y="21" width="13" height="9" rx="1" />
      <path d="M28 22h11M28 27h7" />
      <path
        d="m31 31 4 11 2.4-4.6L42 35z"
        fill="var(--icon-fill, var(--paper))"
        className="icon-cursor"
      />
    </Icon>
  );
}

/** Three clients kept in step by pulses from the middle. */
export function RealtimeIcon() {
  const wires = ["M24 22V10", "M20 27 10.5 35", "M28 27l9.5 8"];
  return (
    <Icon left={3.4}>
      {wires.map((d) => (
        <path key={d} d={d} strokeOpacity={0.3} />
      ))}
      {wires.map((d) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          strokeWidth={2.2}
          className="icon-pulse"
        />
      ))}
      <circle cx="24" cy="24.5" r="3.5" fill="currentColor" stroke="none" />
      <circle cx="24" cy="6.5" r="3.5" />
      <circle cx="7.5" cy="37.5" r="3.5" />
      <circle cx="40.5" cy="37.5" r="3.5" />
    </Icon>
  );
}

/** A terminal printing lines. */
export function ToolsIcon() {
  return (
    <Icon>
      <rect x="3" y="7" width="42" height="34" rx="3" />
      <path d="m10 16 5 4.5-5 4.5" />
      <path d="M19 25h8" className="caret" />
      <path d="M10 33h20" pathLength={1} className="icon-draw" />
    </Icon>
  );
}
