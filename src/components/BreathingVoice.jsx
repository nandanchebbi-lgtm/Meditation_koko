import { useEffect, useRef } from "react";

export default function BreathingVoice({ phase }) {
  const lastPhase = useRef(null);

  useEffect(() => {
    if (!phase || phase === lastPhase.current) return;

    const utter = new SpeechSynthesisUtterance();
    utter.rate = 0.9;
    utter.pitch = 1;
    utter.volume = 1;

    switch (phase) {
      // Deep
      case "inhale-deep":
        utter.text = "Deep Inhale";
        break;
      case "hold-deep":
        utter.text = "Hold Deep";
        break;
      case "exhale-deep":
        utter.text = "Exhale Deep";
        break;

      // Box
      case "inhale-box":
        utter.text = "Box Inhale";
        break;
      case "hold-box":
        utter.text = "Box Hold";
        break;
      case "exhale-box":
        utter.text = "Box Exhale";
        break;

      // 4-7-8
      case "inhale-478":
        utter.text = "4-7-8 Inhale";
        break;
      case "hold-478":
        utter.text = "4-7-8 Hold";
        break;
      case "exhale-478":
        utter.text = "4-7-8 Exhale";
        break;

      // Nadi Shodhana
      case "inhale-left":
        utter.text = "Breathe In Left";
        break;
      case "hold-left":
        utter.text = "Hold Left";
        break;
      case "exhale-right":
        utter.text = "Breathe Out Right";
        break;
      case "inhale-right":
        utter.text = "Breathe In Right";
        break;
      case "hold-right":
        utter.text = "Hold Right";
        break;
      case "exhale-left":
        utter.text = "Breathe Out Left";
        break;

      default:
        return;
    }

    lastPhase.current = phase;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }, [phase]);

  return null;
}