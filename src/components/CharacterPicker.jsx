import { motion } from "framer-motion";

const CHARACTERS = [
    { id: "dragon", label: "Dragon", emoji: "🐉" },
    { id: "unicorn", label: "Unicorn", emoji: "🦄" },
    { id: "robot", label: "Robot", emoji: "🤖" },
    { id: "wizard", label: "Wizard", emoji: "🧙" },
    { id: "mermaid", label: "Mermaid", emoji: "🧜" },
    { id: "custom", label: "Custom", emoji: "✨" },
];

export default function CharacterPicker({ selected, onSelect, onPop, customName, setCustomName }) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <p className="text-sm font-bold uppercase tracking-widest opacity-80 ml-1 text-white">
                    Pick a Character
                </p>
                <div className="grid grid-cols-3 gap-3">
                    {CHARACTERS.map((c) => {
                        const isSelected = selected?.id === c.id;
                        return (
                            <motion.button
                                key={c.id}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    onPop?.();
                                    onSelect(c);
                                }}
                                className={`p-4 rounded-2xl border-2 text-center transition-colors shadow-sm
                                    ${isSelected
                                        ? "border-yellow-400 bg-yellow-400/20"
                                        : "border-white/10 bg-white/5 hover:bg-white/10"
                                    }`}
                            >
                                <motion.span 
                                    className="text-4xl block mb-2"
                                    animate={isSelected ? { y: [0, -5, 0] } : {}}
                                    transition={{ repeat: Infinity, duration: 1.5 }}
                                >
                                    {c.id === 'custom' && selected?.emoji ? selected.emoji : c.emoji}
                                </motion.span>
                                <span className="text-sm text-white font-bold tracking-wide">{c.label}</span>
                            </motion.button>
                        )
                    })}
                </div>
            </div>

            {selected?.id === 'custom' && (
                <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-2"
                >
                    <label className="text-sm text-white font-bold uppercase tracking-widest opacity-80 ml-1">
                        Who is your hero?
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. A flying pancake, Super Squirrel..."
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full bg-white/10 border border-white/20 rounded-2xl
                        px-5 py-3 text-white text-lg placeholder-white/40
                        focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all font-medium"
                    />
                </motion.div>
            )}
        </div>
    );
}