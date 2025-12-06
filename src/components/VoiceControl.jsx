// VoiceControl.jsx
import {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";

function VoiceControl({ onStart, onStop, onReset, sessionEnded }, ref) {
  const recognitionRef = useRef(null);
  const [micEnabled, setMicEnabled] = useState(false);

  // Always store the latest sessionEnded value
  const sessionEndedRef = useRef(sessionEnded);
  useEffect(() => {
    sessionEndedRef.current = sessionEnded;
  }, [sessionEnded]);

  // Create SpeechRecognition once
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("SpeechRecognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;

    // --- Voice Commands ---
    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript
        .trim()
        .toLowerCase();

      console.log("Heard:", transcript);

      if (transcript.includes("start")) onStart();
      if (transcript.includes("stop")) onStop();

      // Allow both "refresh" AND "reset"
      if (
        (transcript.includes("refresh") || transcript.includes("reset")) &&
        sessionEndedRef.current
      ) {
        console.log("Voice: refresh → session resetting");
        onReset();
      }
    };

    // Auto-restart when mic is ON
    recognition.onend = () => {
      if (micEnabled) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch (e) {}
        }, 300);
      }
    };

    recognition.onerror = (e) => {
      console.error("Voice error:", e);
      if (micEnabled && e.error !== "not-allowed") {
        setTimeout(() => {
          try {
            recognition.stop();
            recognition.start();
          } catch (e2) {}
        }, 300);
      }
    };
  }, [micEnabled, onStart, onStop, onReset]);

  // --------- EXPOSED FUNCTION (Button calls this) ---------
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

  // Expose enableMic() to App.jsx
  useImperativeHandle(ref, () => ({
    enableMic,
  }));

  return null; // UI handled externally
}

export default forwardRef(VoiceControl);