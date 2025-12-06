import { useEffect, useRef } from "react";

export default function BreathingVoice({ phase }) {
  const lastPhase = useRef(null);

  useEffect(() => {
    if (!phase || phase === lastPhase.current) return;

    const utterance = new SpeechSynthesisUtterance();
    utterance.rate = 0.9;      // relaxing speed
    utterance.pitch = 1;       // normal tone
    utterance.volume = 1;

    if (phase === "inhale") utterance.text = "Breathe In";
    if (phase === "hold") utterance.text = "Hold";
    if (phase === "exhale") utterance.text = "Breathe Out";

    // Prevent double-speaking
    lastPhase.current = phase;

    // Cancel any previous speech and speak this one
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);

  }, [phase]);

  return null;
}