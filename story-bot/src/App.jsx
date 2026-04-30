import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import CharacterPicker from "./components/CharacterPicker";
import ThemePicker from "./components/ThemePicker";
import StoryDisplay from "./components/StoryDisplay";
import { generateStory } from "./api/generateStory";
import { useSpeech } from "./hooks/useSpeech";
import { useSoundEffects } from "./hooks/useSoundEffects";
import { useBackgroundMusic } from "./hooks/useBackgroundMusic";
import { validateCharacter } from "./api/validateCharacter";

const themeStyles = {
  adventure: "from-orange-600 to-amber-800 text-orange-100",
  friendship: "from-pink-500 to-rose-700 text-pink-50",
  magic: "from-purple-700 to-indigo-900 text-purple-100",
  space: "from-blue-900 via-indigo-950 to-black text-blue-100",
  ocean: "from-cyan-600 to-blue-800 text-cyan-50",
  jungle: "from-emerald-700 to-green-900 text-green-50",
  default: "from-indigo-800 to-purple-900 text-indigo-100"
};

export default function App() {
  // Setup State
  const [character, setCharacter] = useState(null);
  const [theme, setTheme]         = useState(null);
  const [childName, setChildName] = useState("");
  const [customName, setCustomName] = useState("");
  
  // App State
  const [gameState, setGameState] = useState("menu"); // "menu", "playing"
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  
  // Interactive Game State
  const [storyState, setStoryState] = useState({
    traits: [],
    inventory: [],
    relationships: {},
    tension: "low",
    stage: "intro"
  });
  const [currentScene, setCurrentScene] = useState(null);

  // Gamification: Stars
  const [stars, setStars] = useState(0);
  const [showStarAnimation, setShowStarAnimation] = useState(false);

  // Audio and Speech Hooks
  const { speakTheatrical, stop, isSpeaking, voices, selectedVoice, setSelectedVoice, charIndex } = useSpeech();
  const { playPop, playSuccess, playChime } = useSoundEffects();
  useBackgroundMusic(currentScene?.audio_meta?.mood);

  useEffect(() => {
    const savedStars = localStorage.getItem("story_bot_stars");
    if (savedStars) setStars(parseInt(savedStars, 10));
  }, []);

  const startGame = async () => {
    if (!character || !theme) return;
    
    // PRIME the speech engine immediately on click to allow auto-play after async API call
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    
    setLoading(true);
    setError("");

    let finalCharacterLabel = character.label;
    
    // Validate custom character if chosen
    if (character.id === 'custom') {
      if (!customName.trim()) {
        setError("Please name your custom hero!");
        setLoading(false);
        return;
      }
      
      try {
        const validation = await validateCharacter(customName);
        if (!validation.isValid) {
          setError(validation.reason || "Hmm, that hero sounds a bit too mysterious for this story. Try something else!");
          setLoading(false);
          return;
        }
        finalCharacterLabel = customName;
        // Temporarily update character object with the AI-suggested emoji
        setCharacter(prev => ({ ...prev, label: customName, emoji: validation.emoji || "✨" }));
      } catch (err) {
        setError("The character portal is acting strange. Try again!");
        setLoading(false);
        return;
      }
    }

    setGameState("playing");
    stop();

    const initialState = { traits: [], inventory: [], relationships: {}, tension: "low", stage: "intro", stepCount: 1 };
    setStoryState(initialState);

    try {
      const sceneData = await generateStory({
        initialSettings: { 
          character: finalCharacterLabel, 
          theme: theme.label, 
          childName: childName.trim() 
        },
        currentState: initialState,
        userChoice: null // No choice yet, it's the intro
      });
      
      setCurrentScene(sceneData);
      if (sceneData.state_updates) {
        setStoryState(prev => ({ ...prev, ...sceneData.state_updates, stage: "exploration", stepCount: 1 }));
      }
      playChime();
    } catch (err) {
      console.error(err);
      setError("Oops! The magic portal failed. Try again!");
      setGameState("menu");
    } finally {
      setLoading(false);
    }
  };

  const handleChoice = async (choiceText) => {
    // PRIME the speech engine immediately on click
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));

    setLoading(true);
    setError("");
    stop();
    playPop();

    try {
      const sceneData = await generateStory({
        initialSettings: { character: character.label, theme: theme.label, childName: childName.trim() },
        currentState: storyState,
        userChoice: choiceText
      });
      
      setCurrentScene(sceneData);
      
      // Update our internal state tracking based on AI response and increment stepCount
      setStoryState(prev => ({ 
        ...prev, 
        ...(sceneData.state_updates || {}),
        stepCount: prev.stepCount + 1 
      }));

      // Check if it's the end of the story (no choices returned)
      if (!sceneData.choices || sceneData.choices.length === 0) {
        awardStar();
      } else {
        playChime(); // Just a scene transition
      }

    } catch (err) {
      console.error(err);
      setError("The story fairy got lost! Try clicking again.");
    } finally {
      setLoading(false);
    }
  };

  const awardStar = () => {
    const newStars = stars + 1;
    setStars(newStars);
    localStorage.setItem("story_bot_stars", newStars);
    playSuccess();
    setShowStarAnimation(true);
    setTimeout(() => setShowStarAnimation(false), 3000);
  };

  const resetGame = () => {
    setGameState("menu");
    setCurrentScene(null);
    stop();
  };

  const ready = character && theme && !loading;
  
  // Use AI's suggested background color or fallback to theme
  let currentBg = theme ? themeStyles[theme.id] : themeStyles.default;
  if (currentScene?.ui?.background?.includes("dark") || storyState.tension === "high") {
    currentBg = "from-gray-900 to-black text-gray-100"; // Dynamic tension background
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentBg} flex items-center justify-center p-4 sm:p-8 transition-colors duration-1000 font-sans`}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-black/20 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/10 space-y-6 relative"
      >
        {/* Top Bar: Gamification Stars */}
        <div className="absolute top-6 right-6 flex items-center gap-2 bg-black/30 px-4 py-2 rounded-full border border-yellow-400/30 z-10">
          <motion.div 
            animate={showStarAnimation ? { rotate: [0, 180, 360], scale: [1, 1.5, 1] } : {}}
            transition={{ duration: 0.8 }}
          >
            <Star className="text-yellow-400 fill-yellow-400 w-5 h-5" />
          </motion.div>
          <span className="text-yellow-100 font-bold font-display">{stars}</span>
        </div>

        {gameState === "menu" ? (
          <>
            {/* Header */}
            <div className="text-center space-y-2 pt-2">
              <motion.h1 
                className="text-4xl sm:text-5xl font-display font-bold text-white tracking-wide"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                ✨ Adventure Bot ✨
              </motion.h1>
              <p className="text-lg opacity-80 font-medium text-white">
                Choose your hero and start a magical journey!
              </p>
            </div>

            <CharacterPicker 
              selected={character} 
              onSelect={setCharacter} 
              onPop={playPop} 
              customName={customName}
              setCustomName={setCustomName}
            />
            <ThemePicker selected={theme} onSelect={setTheme} onPop={playPop} />

            <motion.div whileHover={{ scale: 1.01 }} className="space-y-2">
              <label className="text-sm text-white font-bold uppercase tracking-widest opacity-80 ml-1">
                Choose character name
              </label>
              <input
                type="text"
                placeholder="e.g. Aryan, Sofia..."
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                maxLength={20}
                className="w-full bg-white/10 border border-white/20 rounded-2xl
                  px-5 py-3 text-white text-lg placeholder-white/40
                  focus:outline-none focus:ring-2 focus:ring-white/50 transition-all font-medium"
              />
            </motion.div>

            <motion.button
              onClick={startGame}
              disabled={!ready}
              whileHover={ready ? { scale: 1.03 } : {}}
              whileTap={ready ? { scale: 0.97 } : {}}
              className={`w-full py-4 rounded-2xl font-display font-bold text-xl text-indigo-900 transition-all shadow-lg
                ${ready ? 'bg-gradient-to-r from-yellow-300 to-yellow-500 hover:shadow-yellow-500/50 hover:shadow-xl' : 'bg-gray-400/50 text-gray-300 cursor-not-allowed'}
              `}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>🪄</motion.span>
                  Opening portal...
                </span>
              ) : "Start Adventure! 🗺️"}
            </motion.button>
          </>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key="scene"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.3 }}
            >
              <StoryDisplay
                scene={currentScene}
                loading={loading}
                onChoice={handleChoice}
                onRestart={resetGame}
                isSpeaking={isSpeaking}
                onSpeak={() => speakTheatrical(currentScene?.speech_sequence, currentScene?.story_text)}
                onStop={stop}
                voices={voices}
                selectedVoice={selectedVoice}
                setSelectedVoice={setSelectedVoice}
                storyState={storyState}
                charIndex={charIndex}
              />
            </motion.div>
          </AnimatePresence>
        )}

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.p 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-red-300 text-center font-bold bg-red-900/30 p-3 rounded-xl border border-red-500/30 mt-4"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}