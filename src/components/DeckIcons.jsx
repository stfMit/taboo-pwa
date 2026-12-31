const SVG_PROPS = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  focusable: "false"
};

export function BackIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
    </svg>
  );
}

export function ResetIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

export function TransferIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function ShareIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
      <path d="M16 6l-4-4-4 4M12 2v13" />
    </svg>
  );
}

export function ImportIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
      <path d="M8 10l4 4 4-4M12 2v12" />
    </svg>
  );
}
