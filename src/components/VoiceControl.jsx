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

    // result handler -> uses latest refs
    recognition.onresult = (event) => {
      // Grab the most recent transcript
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
      if (micEnabledRef.current) {
        // short delay then restart
        setTimeout(() => {
          try {
            recognition.start();
            console.log("VoiceControl: recognition restarted after end.");
          } catch (err) {
            console.warn("VoiceControl: failed to restart recognition after end:", err);
          }
        }, 250);
      }
    };

    recognition.onerror = (e) => {
      console.error("VoiceControl error event:", e);
      // If not allowed, user denied — do not auto-restart
      if (e && e.error === "not-allowed") {
        console.warn("VoiceControl: permission denied (not-allowed).");
        // ensure state reflects it
        micEnabledRef.current = false;
        setMicEnabled(false);
      } else if (micEnabledRef.current) {
        // Try to recover from transient errors (no-speech etc.)
        setTimeout(() => {
          try {
            recognition.stop();
            recognition.start();
            console.log("VoiceControl: restarted after error.");
          } catch (err2) {
            console.warn("VoiceControl restart after error failed:", err2);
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
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    };
  }, []); // run once on mount

  // Enable mic: must call recognition.start() synchronously (in click handler) to satisfy browser gesture rules.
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
      // Start recognition immediately — keep this synchronous to preserve the user gesture.
      recognition.start();
      micEnabledRef.current = true;
      setMicEnabled(true);
      console.log("%cVoiceControl: MIC ENABLED + LISTENING", "color: green");
      return;
    } catch (startErr) {
      console.warn("VoiceControl: recognition.start() threw:", startErr);

      // If start() throws (permission prompt required or other), try to prompt via getUserMedia,
      // then attempt to start again (user might need to click again).
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        console.log("VoiceControl: attempting to prompt mic permission using getUserMedia()");
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((stream) => {
            // keep stream alive briefly so permission stays granted; we won't attach it, but we won't stop immediately
            try {
              // optional: do not stop stream immediately; let the browser keep permission
              // If you want to release it: stream.getTracks().forEach(t => t.stop());
            } catch (e) {}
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
      } else {
        console.error("VoiceControl: no navigator.mediaDevices.getUserMedia available");
      }
    }
  };

  // disableMic: stops recognition cleanly
  const disableMic = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    try {
      recognition.stop();
    } catch (e) {
      /* ignore */
    }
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

  // This component is headless (no UI)
  return null;
}

export default forwardRef(VoiceControl);