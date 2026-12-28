"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

interface ThemeToggleProps {
  className?: string
}

/**
 * Animated pill theme toggle wired to `next-themes`.
 * Uses `dark:` CSS variants for the track, thumb position, and icons so SSR and
 * client hydration always match with zero flash.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={cn(
        "flex h-8 w-16 shrink-0 cursor-pointer items-center rounded-full border border-zinc-200 bg-white p-1 transition-all duration-300 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none dark:border-zinc-800 dark:bg-zinc-950",
        className
      )}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex h-6 w-6 translate-x-8 items-center justify-center rounded-full bg-gray-200 transition-transform duration-300 dark:translate-x-0 dark:bg-zinc-800">
          <Sun
            className="h-4 w-4 text-gray-700 dark:hidden"
            strokeWidth={1.5}
          />
          <Moon
            className="hidden h-4 w-4 text-white dark:block"
            strokeWidth={1.5}
          />
        </div>
        <div className="flex h-6 w-6 -translate-x-8 items-center justify-center rounded-full bg-transparent transition-transform duration-300 dark:translate-x-0">
          <Moon
            className="h-4 w-4 text-black dark:hidden"
            strokeWidth={1.5}
          />
          <Sun
            className="hidden h-4 w-4 text-gray-500 dark:block"
            strokeWidth={1.5}
          />
        </div>
      </div>
    </button>
  )
}
