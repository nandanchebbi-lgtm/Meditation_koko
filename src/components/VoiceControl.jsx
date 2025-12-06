import { useEffect, useRef, useState } from "react";

export default function VoiceControl({ onStart, onStop, onReset, sessionEnded }) {
  const recognitionRef = useRef(null);
  const [micEnabled, setMicEnabled] = useState(false);
  const sessionEndedRef = useRef(sessionEnded);

  // Keep ref in sync with latest sessionEnded state
  useEffect(() => {
    sessionEndedRef.current = sessionEnded;
  }, [sessionEnded]);

  // Only create recognition once
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("SpeechRecognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      const transcript =
        event.results[event.results.length - 1][0].transcript.trim().toLowerCase();

      console.log("Heard:", transcript);

      if (transcript.includes("start")) onStart();
      if (transcript.includes("stop")) onStop();

      // 🔹 Use the ref to always read latest sessionEnded
      if (transcript.includes("refresh") && sessionEndedRef.current) {
        console.log("Voice command: refresh → resetting session");
        onReset();
      }
    };

    recognition.onerror = (e) => {
      console.error("VoiceRecognition error:", e);
      if (micEnabled && e.error !== "not-allowed") {
        setTimeout(() => {
          try {
            recognition.stop();
            recognition.start();
          } catch {}
        }, 250);
      }
    };

    recognition.onend = () => {
      if (micEnabled) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch {}
        }, 250);
      }
    };
  }, [micEnabled, onStart, onStop, onReset]);

  // Called from Face.jsx button
  const enableMic = async () => {
    if (micEnabled) return;
    const recognition = recognitionRef.current;
    if (!recognition) return;

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      recognition.start();
      setMicEnabled(true);
      console.log("%cMIC ENABLED + LISTENING", "color: green");
    } catch (err) {
      console.error("Microphone permission denied:", err);
    }
  };

  return null; // UI handled by Face.jsx
}