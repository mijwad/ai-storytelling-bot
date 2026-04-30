import { useState, useEffect, useRef } from "react";

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [charIndex, setCharIndex] = useState(null);
  
  const sequenceRef = useRef([]);
  const currentSegmentIndex = useRef(0);
  const charOffsetRef = useRef(0);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (!selectedVoice && availableVoices.length > 0) {
        const bestVoice = availableVoices.find(v => v.name.includes("UK English Male")) ||
                          availableVoices.find(v => v.lang === "en-GB") ||
                          availableVoices.find(v => v.name.includes("Natural")) ||
                          availableVoices.find(v => v.lang === "en-US");
        if (bestVoice) setSelectedVoice(bestVoice);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, [selectedVoice]);

  const stop = () => {
    if (window._speechTimer) clearInterval(window._speechTimer);
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setCharIndex(null);
    charOffsetRef.current = 0;
    currentSegmentIndex.current = 0;
  };

  const speakTheatrical = (sequence, fallbackText) => {
    stop();
    console.log("Speaking theatrical sequence:", sequence);
    
    const finalSequence = (sequence && sequence.length > 0) 
      ? sequence 
      : [{ type: "narration", text: fallbackText || "No text to read", voice: { pitch: 1, rate: 0.9 } }];
    
    setTimeout(() => {
      sequenceRef.current = finalSequence;
      currentSegmentIndex.current = 0;
      charOffsetRef.current = 0;
      setIsSpeaking(true);
      playNextSegment();
    }, 100);
  };

  const playNextSegment = () => {
    const idx = currentSegmentIndex.current;
    if (idx >= sequenceRef.current.length) {
      console.log("Sequence complete");
      setIsSpeaking(false);
      setCharIndex(null);
      return;
    }

    const segment = sequenceRef.current[idx];
    console.log("Playing segment:", segment);
    
    if (!segment.text) {
      currentSegmentIndex.current++;
      playNextSegment();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(segment.text);
    
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.pitch = segment.voice?.pitch || 1.0;
    utterance.rate = segment.voice?.rate || 1.0;
    utterance.lang = selectedVoice ? selectedVoice.lang : "en-US";

    utterance.onstart = () => {
      // Fallback Timer Logic for voices that don't support onboundary (like UK Male on Windows)
      const charsPerSecond = 15 * (utterance.rate || 1);
      let startTime = Date.now();
      
      if (window._speechTimer) clearInterval(window._speechTimer);
      window._speechTimer = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const estimatedChars = Math.floor(elapsed * charsPerSecond);
        
        // Only update if we are within the current segment
        if (estimatedChars < segment.text.length) {
          setCharIndex(charOffsetRef.current + estimatedChars);
        }
      }, 100);
    };

    utterance.onboundary = (e) => {
      if (e.name === 'word') {
        // If native boundaries work, they will override the timer for perfect sync
        setCharIndex(charOffsetRef.current + e.charIndex);
      }
    };

    utterance.onend = () => {
      if (window._speechTimer) clearInterval(window._speechTimer);
      charOffsetRef.current += segment.text.length + 1; 
      currentSegmentIndex.current++;
      playNextSegment();
    };

    utterance.onerror = () => {
      if (window._speechTimer) clearInterval(window._speechTimer);
      setIsSpeaking(false);
      setCharIndex(null);
    };

    window.speechSynthesis.speak(utterance);
    window._currentUtterance = utterance;
  };

  return { speakTheatrical, stop, isSpeaking, voices, selectedVoice, setSelectedVoice, charIndex };
}