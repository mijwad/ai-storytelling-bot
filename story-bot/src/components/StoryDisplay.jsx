import { useEffect } from "react";
import { motion } from "framer-motion";
import { Volume2, Square, Sparkles, ChevronRight, RotateCcw, Backpack, Heart } from "lucide-react";

export default function StoryDisplay({ 
  scene, loading, onChoice, onRestart, 
  isSpeaking, onSpeak, onStop, 
  voices, selectedVoice, setSelectedVoice,
  storyState, charIndex
}) {
  
  // Auto-speak when scene changes and not loading
  useEffect(() => {
    if (!loading && (scene?.speech_sequence || scene?.story_text)) {
      // Small timeout to ensure the browser has finished any previous "cancel" actions
      const timer = setTimeout(() => {
        onSpeak();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [scene, loading]);

  if (!scene) return null;

  // Split story_text into paragraphs
  const paragraphs = (scene.story_text || "No story content found.").split(/\n+/).filter(p => p.trim() !== "");

  // Voice filtering
  const englishVoices = voices.filter(v => v.lang.startsWith("en"));
  const displayVoices = englishVoices.length > 0 ? englishVoices : voices;

  const isEnding = !scene.choices || scene.choices.length === 0;

  // Render Traits and Inventory tags if they exist
  const hasInventory = storyState?.inventory?.length > 0;
  const hasTraits = storyState?.traits?.length > 0;

  // Tracking char index across paragraphs for highlighting
  let globalCharOffset = 0;

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/20 shadow-xl text-left relative overflow-hidden">
      
      {/* Decorative stars */}
      <Sparkles className="absolute top-4 right-4 text-yellow-300 opacity-50 w-6 h-6" />
      <Sparkles className="absolute bottom-32 left-4 text-yellow-300 opacity-30 w-4 h-4" />

      {/* Story Status Bar */}
      <div className="flex flex-wrap gap-2 mb-4 border-b border-white/10 pb-4">
        {hasInventory && (
          <div className="flex items-center gap-1 bg-blue-500/30 px-3 py-1 rounded-full text-blue-100 text-xs font-bold uppercase tracking-wider">
            <Backpack size={14} /> 
            {storyState.inventory.join(", ")}
          </div>
        )}
        {hasTraits && (
          <div className="flex items-center gap-1 bg-pink-500/30 px-3 py-1 rounded-full text-pink-100 text-xs font-bold uppercase tracking-wider">
            <Heart size={14} /> 
            {storyState.traits.slice(-3).join(", ")}
          </div>
        )}
      </div>

      {/* Story Content with Animated Word Highlighting */}
      <div className={`space-y-6 mb-8 transition-opacity ${loading ? 'opacity-50' : 'opacity-100'}`}>
        {paragraphs.map((p, i) => {
          // Sync paragraph offset exactly with scene.story_text
          const pStart = scene.story_text.indexOf(p);
          let charCounter = pStart === -1 ? 0 : pStart;

          // Split by whitespace but keep the whitespace tokens
          const words = p.split(/(\s+)/);

          return (
            <motion.p 
              key={i} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white/95 leading-relaxed text-2xl font-medium tracking-wide flex flex-wrap"
            >
              {words.map((word, j) => {
                const isSpace = /\s+/.test(word);
                const wordStart = charCounter;
                const wordEnd = charCounter + word.length;
                charCounter = wordEnd;

                if (isSpace) return <span key={j} className="whitespace-pre"> </span>;

                // Active if the speech engine is currently within this word's range
                const isActive = isSpeaking && charIndex !== null && 
                               charIndex >= wordStart && 
                               charIndex <= wordEnd + 1; // small buffer for sync

                return (
                  <motion.span
                    key={j}
                    animate={{
                      opacity: isActive ? 1 : 0.5,
                      scale: isActive ? 1.08 : 1, // Smaller bubble effect as requested
                      y: isActive ? -2 : 0,       // Subtle lift
                      color: isActive ? "#fde047" : "#ffffff", // Yellow glow
                      textShadow: isActive ? "0px 0px 12px rgba(253, 224, 71, 0.4)" : "none",
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="inline-block relative"
                  >
                    {word}
                  </motion.span>
                );
              })}
            </motion.p>
          );
        })}
      </div>

      {/* Interactive Choices */}
      <div className="space-y-3 mb-8">
        {!loading && !isEnding && scene.choices?.map((choice, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + (i * 0.1) }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onChoice(choice.text)}
            className="w-full text-left p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all flex items-center justify-between group shadow-md"
          >
            <div>
              <p className="text-white font-bold text-lg">{choice.text}</p>
              {choice.effect && (
                <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider opacity-70 group-hover:opacity-100 transition-opacity mt-1">
                  Effect: {choice.effect}
                </p>
              )}
            </div>
            <ChevronRight className="text-white/50 group-hover:text-yellow-300 transition-colors" />
          </motion.button>
        ))}

        {loading && (
          <div className="flex justify-center p-8">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="text-4xl">
              🪄
            </motion.div>
          </div>
        )}

        {isEnding && !loading && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRestart}
            className="w-full p-4 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-600 text-white font-bold text-lg flex items-center justify-center gap-2 shadow-lg"
          >
            <RotateCcw size={20} /> Play Again!
          </motion.button>
        )}
      </div>

      {/* Audio Controls */}
      <div className="mt-6 flex flex-col items-center gap-4 pt-4 border-t border-white/10">
        
        {/* Play/Stop Buttons */}
        <div className="flex w-full gap-3">
          {!isSpeaking ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onSpeak}
              className="flex-1 py-3 rounded-xl font-bold text-white text-base transition-all shadow-lg flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20"
            >
              <Volume2 size={18} /> Read Scene Loud
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onStop}
              className="flex-1 py-3 rounded-xl font-bold text-white text-base transition-all shadow-lg flex items-center justify-center gap-2 bg-red-500/80 hover:bg-red-500 shadow-red-500/20"
            >
              <Square fill="currentColor" size={18} /> Stop Reading
            </motion.button>
          )}
        </div>

        {/* Voice Selector */}
        {displayVoices.length > 0 && (
          <div className="w-full flex items-center justify-between bg-black/20 rounded-xl p-2 px-4 border border-white/10">
            <label className="text-sm text-white/80 font-bold uppercase tracking-wider">Voice:</label>
            <select 
              className="bg-transparent text-white font-medium focus:outline-none appearance-none cursor-pointer max-w-[200px] truncate"
              value={selectedVoice?.name || ""}
              onChange={(e) => {
                const voice = voices.find(v => v.name === e.target.value);
                if (voice) setSelectedVoice(voice);
              }}
            >
              {displayVoices.map(v => (
                <option key={v.name} value={v.name} className="text-black bg-white">
                  {v.name.replace(/Microsoft |Google /g, "")}
                </option>
              ))}
            </select>
          </div>
        )}

        {isSpeaking && (
          <div className="flex items-end justify-center gap-1 h-8 w-full mt-2 mb-2">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="w-2 bg-yellow-300 rounded-full"
                animate={{ height: ["20%", "100%", "20%"] }}
                transition={{
                  repeat: Infinity,
                  duration: 0.8,
                  delay: i * 0.1,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}