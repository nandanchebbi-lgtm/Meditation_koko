import React, { useState, useEffect, useRef } from "react";

import DeepBreathingEngine from "./components/modes/DeepBreathingEngine";
import BoxBreathingEngine from "./components/modes/BoxBreathingEngine";
import FourSevenEightEngine from "./components/modes/FourSevenEightEngine";
import NadiShodhanaEngine from "./components/modes/NadiShodhanaEngine";

import BreathingFace from "./components/Face";
import BreathingVoice from "./components/BreathingVoice";
import Instructions from "./components/Instructions";
import Panel from "./components/panel";

import "./components/panel.css";

const IntroAudioPath = "/opening_1.wav";
const EndAudioPath = "/ending_1.wav";

export default function App() {
  const [isBreathing, setIsBreathing] = useState(false);
  const [phase, setPhase] = useState("idle");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [mode, setMode] = useState("deep");

  const introRef = useRef(null);
  const endRef = useRef(null);
  const recognitionRef = useRef(null);

  const micEnabledRef = useRef(false);
  const isBreathingRef = useRef(false);
  const introPlayedRef = useRef(false);

  // --------------------------
  // AUDIO INIT
  // --------------------------
  useEffect(() => {
    introRef.current = new Audio(IntroAudioPath);
    introRef.current.preload = "auto";

    endRef.current = new Audio(EndAudioPath);
    endRef.current.preload = "auto";

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  // --------------------------
  // PLAY INTRO FIRST TIME ONLY
  // --------------------------
  useEffect(() => {
    const playIntroOnce = () => {
      if (introPlayedRef.current) return;
      introPlayedRef.current = true;

      introRef.current.currentTime = 0;
      introRef.current.play().catch(() => {});
    };

    window.addEventListener("click", playIntroOnce);
    window.addEventListener("keydown", playIntroOnce);
    window.addEventListener("touchstart", playIntroOnce);

    return () => {
      window.removeEventListener("click", playIntroOnce);
      window.removeEventListener("keydown", playIntroOnce);
      window.removeEventListener("touchstart", playIntroOnce);
    };
  }, []);

  // Keep refs synced
  useEffect(() => {
    micEnabledRef.current = micEnabled;
  }, [micEnabled]);

  useEffect(() => {
    isBreathingRef.current = isBreathing;
  }, [isBreathing]);

  // --------------------------
  // BREATHING CONTROLS
  // --------------------------
  const startBreathing = () => {
    if (!isBreathingRef.current) {
      setElapsedTime(0);
      setIsBreathing(true);
      setPhase("inhale");
      setSessionEnded(false);

      if (endRef.current) {
        endRef.current.pause();
        endRef.current.currentTime = 0;
      }
    }
  };

  const stopBreathing = () => {
    if (!isBreathingRef.current) return;

    setIsBreathing(false);

    // IMPORTANT FIX
    setPhase("stopped");
    setSessionEnded(true);

    setTimeout(() => {
      endRef.current.currentTime = 0;
      endRef.current.play().catch(() => {});
    }, 500);
  };

  const resetSession = () => {
    setPhase("idle");
    setIsBreathing(false);
    setSessionEnded(false);
    setElapsedTime(0);
  };

  // --------------------------
  // ENABLE MIC + VOICE COMMANDS
  // --------------------------
  const enableMic = async () => {
    try {
      if (micEnabledRef.current) return;
      setMicEnabled(true);

      await navigator.mediaDevices.getUserMedia({ audio: true });

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) return;

      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        const text = event.results[event.results.length - 1][0].transcript
          .trim()
          .toLowerCase();

        if (text.includes("start")) startBreathing();
        if (text.includes("stop")) stopBreathing();
        if (text.includes("refresh") && sessionEnded) resetSession();
      };

      recognition.onend = () => {
        if (micEnabledRef.current) recognition.start();
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      console.error(err);
    }
  };

  // --------------------------
  // BREATHING ENGINE SELECTION
  // --------------------------
  const renderBreathingEngine = () => {
    switch (mode) {
      case "deep":
        return (
          <DeepBreathingEngine
            isBreathing={isBreathing}
            elapsedTime={elapsedTime}
            setElapsedTime={setElapsedTime}
            stopBreathing={stopBreathing}
            setPhase={setPhase}
          />
        );
      case "box":
        return (
          <BoxBreathingEngine
            isBreathing={isBreathing}
            elapsedTime={elapsedTime}
            setElapsedTime={setElapsedTime}
            stopBreathing={stopBreathing}
            setPhase={setPhase}
          />
        );
      case "478":
        return (
          <FourSevenEightEngine
            isBreathing={isBreathing}
            elapsedTime={elapsedTime}
            setElapsedTime={setElapsedTime}
            stopBreathing={stopBreathing}
            setPhase={setPhase}
          />
        );
      case "nadi":
        return (
          <NadiShodhanaEngine
            isBreathing={isBreathing}
            elapsedTime={elapsedTime}
            setElapsedTime={setElapsedTime}
            stopBreathing={stopBreathing}
            setPhase={setPhase}
          />
        );
      default:
        return null;
    }
  };

  // --------------------------
  // FINAL LAYOUT
  // --------------------------
  return (
    <div className="layout-grid">
      {/* LEFT PANEL */}
      <div className="left-column">
        <Panel layout="left" mode={mode} selectMode={setMode} />
      </div>

      {/* CENTER */}
      <div className="center-column">
        {renderBreathingEngine()}

        <BreathingFace
          phase={phase}
          elapsedTime={elapsedTime}
          isStopped={sessionEnded}
        />

        <Instructions phase={phase} />
        <BreathingVoice phase={phase} />
      </div>

      {/* RIGHT PANEL */}
      <div className="right-column">
        <Panel
          layout="right"
          onStartBreathing={startBreathing}
          onStopBreathing={stopBreathing}
          onReset={resetSession}
          onMicEnable={enableMic}
          isStopped={sessionEnded}
        />
      </div>
    </div>
  );
}