import { motion } from "framer-motion";

const THEMES = [
  { id: "adventure",  label: "🗺 Adventure",  color: "bg-orange-500", glow: "shadow-orange-500/50" },
  { id: "friendship", label: "💛 Friendship", color: "bg-pink-500",   glow: "shadow-pink-500/50" },
  { id: "magic",      label: "✨ Magic",      color: "bg-purple-500", glow: "shadow-purple-500/50" },
  { id: "space",      label: "🚀 Space",      color: "bg-blue-600",   glow: "shadow-blue-600/50" },
  { id: "ocean",      label: "🌊 Ocean",      color: "bg-cyan-500",   glow: "shadow-cyan-500/50" },
  { id: "jungle",     label: "🌿 Jungle",     color: "bg-green-600",  glow: "shadow-green-600/50" },
];

export default function ThemePicker({ selected, onSelect, onPop }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold uppercase tracking-widest opacity-80 ml-1 text-white">
        Pick a Theme
      </p>
      <div className="flex flex-wrap gap-3">
        {THEMES.map((t) => {
          const isSelected = selected?.id === t.id;
          return (
            <motion.button
              key={t.id}
              onClick={() => {
                onPop?.();
                onSelect(t);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-5 py-3 rounded-full font-bold text-sm text-white transition-all shadow-md
                ${t.color}
                ${isSelected
                  ? `ring-4 ring-white shadow-lg ${t.glow}`
                  : "opacity-70 hover:opacity-100"
                }`}
            >
              {t.label}
            </motion.button>
          )
        })}
      </div>
    </div>
  );
}