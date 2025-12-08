import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default forwardRef(function VoiceControl({ onStart, onStop, onReset }, ref) {
  const recognitionRef = useRef(null);
  const micEnabledRef = useRef(false);
  const recognitionRunningRef = useRef(false);
  const userSpokeRef = useRef(false);

  useEffect(() => {
    if (!SpeechRecognition) {
      console.error("SpeechRecognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      userSpokeRef.current = true;

      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i][0]?.transcript?.toLowerCase().trim();
        if (!transcript) continue;

        console.log("Voice heard:", transcript);

        if (transcript.includes("start")) onStart?.();
        if (transcript.includes("stop")) onStop?.();
        if (transcript.includes("reset")) onReset?.();
      }
    };

    recognition.onerror = (e) => {
      recognitionRunningRef.current = false;

      if (e.error === "no-speech" && micEnabledRef.current && userSpokeRef.current) {
        console.warn("No speech detected, restarting recognition...");
        setTimeout(() => {
          if (!recognitionRunningRef.current) {
            try { recognition.start(); recognitionRunningRef.current = true; } catch {}
          }
        }, 500);
      } else if (e.error !== "no-speech") {
        console.warn("SpeechRecognition error:", e.error);
      }
    };

    recognition.onend = () => {
      recognitionRunningRef.current = false;
      if (micEnabledRef.current) {
        setTimeout(() => {
          if (!recognitionRunningRef.current) {
            try { recognition.start(); recognitionRunningRef.current = true; } catch {}
          }
        }, 300);
      }
    };
  }, [onStart, onStop, onReset]);

  useImperativeHandle(ref, () => ({
    enableMic: async () => {
      console.log("MIC BUTTON CLICKED");

      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        micEnabledRef.current = true;

        if (!recognitionRunningRef.current && recognitionRef.current) {
          recognitionRef.current.start();
          recognitionRunningRef.current = true;
          console.log("Speech recognition started");
        }
      } catch (err) {
        console.error("Mic permission denied:", err);
      }
    },

    disableMic: () => {
      micEnabledRef.current = false;
      recognitionRunningRef.current = false;
      try { recognitionRef.current?.stop(); console.log("Speech recognition stopped"); } catch {}
    },

    isMicEnabled: () => micEnabledRef.current,
  }));

  return null;
});