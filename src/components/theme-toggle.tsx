"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = !mounted || resolvedTheme === "dark";
  return (
    <button
      aria-label="Toggle dark and light mode"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={`relative flex h-9 w-16 items-center rounded-full border border-line bg-card-2 px-1 transition-colors ${className}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={`flex h-7 w-7 items-center justify-center rounded-full ${dark ? "ml-auto bg-iris text-white" : "bg-amber text-black"}`}
      >
        {dark ? <Moon size={15} /> : <Sun size={15} />}
      </motion.span>
    </button>
  );
}
