// VoiceControl.jsx
import {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";

/**
 * VoiceControl
 *
 * - Creates SpeechRecognition once on mount.
 * - Keeps latest callbacks in refs so recognition handlers always call the latest functions.
 * - Calls recognition.start() synchronously inside enableMic() to preserve the "user gesture".
 * - Falls back to prompting getUserMedia() if start() throws permission errors.
 * - Exposes enableMic() (and disableMic()) via ref so App.jsx can call voiceRef.current.enableMic().
 */

function VoiceControl({ onStart, onStop, onReset, sessionEnded }, ref) {
  const recognitionRef = useRef(null);
  const micEnabledRef = useRef(false); // stable ref for handlers
  const [micEnabled, setMicEnabled] = useState(false);

  // keep latest callbacks/flags in refs to avoid stale closures
  const onStartRef = useRef(onStart);
  const onStopRef = useRef(onStop);
  const onResetRef = useRef(onReset);
  const sessionEndedRef = useRef(sessionEnded);

  useEffect(() => {
    onStartRef.current = onStart;
  }, [onStart]);
  useEffect(() => {
    onStopRef.current = onStop;
  }, [onStop]);
  useEffect(() => {
    onResetRef.current = onReset;
  }, [onReset]);
  useEffect(() => {
    sessionEndedRef.current = sessionEnded;
  }, [sessionEnded]);

  // Create SpeechRecognition once on mount
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("SpeechRecognition not supported in this browser.");
      return () => {};
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    let restarting = false; // guard to prevent multiple restarts

    // result handler -> uses latest refs
    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      const transcript = (last && last[0] && last[0].transcript) || "";
      const sanitized = transcript.trim().toLowerCase();

      if (!sanitized) return;
      console.log("VoiceControl heard:", sanitized);

      if (sanitized.includes("start")) {
        try {
          onStartRef.current && onStartRef.current();
        } catch (e) {
          console.error("onStartRef error:", e);
        }
      }

      if (sanitized.includes("stop")) {
        try {
          onStopRef.current && onStopRef.current();
        } catch (e) {
          console.error("onStopRef error:", e);
        }
      }

      if (
        (sanitized.includes("refresh") || sanitized.includes("reset")) &&
        sessionEndedRef.current
      ) {
        console.log("VoiceControl: reset command detected (voice).");
        try {
          onResetRef.current && onResetRef.current();
        } catch (e) {
          console.error("onResetRef error:", e);
        }
      }
    };

    // When recognition ends unexpectedly, restart only if mic should be on
    recognition.onend = () => {
      console.log("VoiceControl: recognition.onend fired. micEnabled=", micEnabledRef.current);
      if (micEnabledRef.current && !restarting) {
        restarting = true;
        setTimeout(() => {
          try {
            recognition.start();
            console.log("VoiceControl: recognition restarted after end.");
          } catch (err) {
            console.warn("VoiceControl: failed to restart recognition after end:", err);
          } finally {
            restarting = false;
          }
        }, 250);
      }
    };

    recognition.onerror = (e) => {
      console.error("VoiceControl error event:", e);

      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        console.warn("VoiceControl: permission denied.");
        micEnabledRef.current = false;
        setMicEnabled(false);
        return;
      }

      // Handle transient errors gracefully
      if (micEnabledRef.current && !restarting) {
        restarting = true;
        setTimeout(() => {
          try {
            recognition.stop();
            recognition.start();
            console.log("VoiceControl: restarted after error.");
          } catch (err2) {
            console.warn("VoiceControl restart after error failed:", err2);
          } finally {
            restarting = false;
          }
        }, 300);
      }
    };

    recognitionRef.current = recognition;

    // cleanup
    return () => {
      try {
        recognition.onresult = null;
        recognition.onend = null;
        recognition.onerror = null;
        recognition.stop();
      } catch (e) {}
      recognitionRef.current = null;
    };
  }, []); // run once on mount

  // Enable mic: must call recognition.start() synchronously (in click handler)
  const enableMic = () => {
    if (micEnabledRef.current) {
      console.log("VoiceControl: mic already enabled.");
      return;
    }

    const recognition = recognitionRef.current;
    if (!recognition) {
      console.warn("VoiceControl: recognition not available (unsupported).");
      return;
    }

    try {
      recognition.start();
      micEnabledRef.current = true;
      setMicEnabled(true);
      console.log("%cVoiceControl: MIC ENABLED + LISTENING", "color: green");
    } catch (startErr) {
      console.warn("VoiceControl: recognition.start() threw:", startErr);

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then(() => {
            try {
              recognition.start();
              micEnabledRef.current = true;
              setMicEnabled(true);
              console.log("%cVoiceControl: MIC ENABLED + LISTENING (after getUserMedia)", "color: green");
            } catch (err2) {
              console.error("VoiceControl: recognition.start() failed after getUserMedia:", err2);
            }
          })
          .catch((gerr) => {
            console.error("VoiceControl: user denied getUserMedia permission or error:", gerr);
            micEnabledRef.current = false;
            setMicEnabled(false);
          });
      }
    }
  };

  // disableMic: stops recognition cleanly
  const disableMic = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    try {
      recognition.stop();
    } catch (e) {}
    micEnabledRef.current = false;
    setMicEnabled(false);
    console.log("VoiceControl: mic disabled.");
  };

  // Expose functions to parent via ref
  useImperativeHandle(ref, () => ({
    enableMic,
    disableMic,
    isMicEnabled: () => micEnabledRef.current,
  }));

  return null; // headless component
}

export default forwardRef(VoiceControl);