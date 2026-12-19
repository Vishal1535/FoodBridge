import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../Context/ThemeContext";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Toggle theme"
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`relative flex h-9 w-16 items-center rounded-full p-1 border transition-colors duration-300 cursor-pointer ${
        isDark ? "bg-slate-800 border-slate-600" : "bg-base-200 border-base-300"
      }`}
    >
      {/* Background Icons */}
      <span className="flex w-full justify-between px-1.5">
        <Sun
          size={13}
          className={`transition-opacity duration-300 ${
            isDark ? "text-slate-400 opacity-50" : "opacity-0"
          }`}
        />
        <Moon
          size={13}
          className={`transition-opacity duration-300 ${
            isDark ? "opacity-0" : "text-slate-500 opacity-50"
          }`}
        />
      </span>

      {/* Sliding Circle Knob */}
      <span
        className={`absolute left-1 flex h-7 w-7 items-center justify-center rounded-full bg-base-100 shadow-md transition-transform duration-300 ease-in-out ${
          isDark ? "translate-x-7" : "translate-x-0"
        }`}
      >
        {isDark ? (
          <Moon size={14} className="text-indigo-400" />
        ) : (
          <Sun size={14} className="text-amber-500" />
        )}
      </span>
    </button>
  );
};
