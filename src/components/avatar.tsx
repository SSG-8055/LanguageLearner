import { cn } from "@/lib/client";

const COLORS: Record<string, string> = {
  violet: "from-[#8b6dff] to-[#4b2fd1]",
  lime: "from-[#c6ff3d] to-[#5fa300]",
  coral: "from-[#ff8a7a] to-[#ff3d57]",
  cyan: "from-[#7ff6ff] to-[#0fa3b1]",
  amber: "from-[#ffd36b] to-[#f08c00]",
  pink: "from-[#ff8ae6] to-[#c21fa0]",
};

export function Avatar({
  emoji,
  color = "violet",
  size = 44,
  ring,
  className,
}: {
  emoji: string;
  color?: string;
  size?: number;
  ring?: string[] | null;
  className?: string;
}) {
  const gold = ring?.includes("frame-gold");
  const neon = !gold && ring?.includes("frame-neon");
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      {(gold || neon) && (
        <span
          className="absolute -inset-[3px] animate-spin-slow rounded-full"
          style={{
            background: gold
              ? "conic-gradient(#ffd700, #fff3b0, #d4a000, #ffd700)"
              : "conic-gradient(#c6ff3d, #5ce1e6, #8b6dff, #ff4fd8, #c6ff3d)",
          }}
        />
      )}
      <span
        className={cn("relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br shadow-inner", COLORS[color] ?? COLORS.violet)}
        style={{ fontSize: size * 0.52 }}
      >
        {emoji}
      </span>
      {gold && <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-sm">👑</span>}
    </span>
  );
}
