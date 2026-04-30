import { useEffect, useRef } from 'react';

export function useBackgroundMusic(mood) {
  const audioContextRef = useRef(null);
  const oscillatorsRef = useRef([]);

  const stopMusic = () => {
    oscillatorsRef.current.forEach(osc => {
      try { osc.stop(); } catch(e) {}
    });
    oscillatorsRef.current = [];
  };

  const playMood = (currentMood) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    stopMusic();
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    // Mood Settings: [Frequencies]
    let freqs = [];
    let wave = 'sine';
    let gainValue = 0.05;

    switch (currentMood) {
      case 'happy':
        freqs = [261.63, 329.63, 392.00]; // C Major
        wave = 'triangle';
        break;
      case 'mystery':
        freqs = [220.00, 261.63, 329.63]; // A Minor
        wave = 'sine';
        gainValue = 0.03;
        break;
      case 'danger':
        freqs = [82.41, 87.31]; // Low E, F (tension)
        wave = 'sawtooth';
        gainValue = 0.02;
        break;
      case 'magical':
        freqs = [523.25, 659.25, 783.99, 1046.50]; // High C Maj
        wave = 'sine';
        gainValue = 0.02;
        break;
      default:
        return; // No music for default
    }

    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = wave;
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      
      // Add a slow "pulse" to make it feel like music
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(gainValue, ctx.currentTime + 2);
      gain.gain.setTargetAtTime(0, ctx.currentTime + 4, 1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      oscillatorsRef.current.push(osc);
      
      // Loop the pulse
      setInterval(() => {
        if (!oscillatorsRef.current.includes(osc)) return;
        gain.gain.linearRampToValueAtTime(gainValue, ctx.currentTime + 1);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3);
      }, 4000);
    });
  };

  useEffect(() => {
    if (mood) playMood(mood);
    return () => stopMusic();
  }, [mood]);

  return { stopMusic };
}
