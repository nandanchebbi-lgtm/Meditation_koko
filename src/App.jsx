// App.jsx
import React, { useState, useEffect, useRef } from "react";

import DeepBreathingEngine from "./components/modes/DeepBreathingEngine";
import BoxBreathingEngine from "./components/modes/BoxBreathingEngine";
import FourSevenEightEngine from "./components/modes/FourSevenEightEngine";
import NadiShodhanaEngine from "./components/modes/NadiShodhanaEngine";

import BreathingFace from "./components/Face";
import BreathingVoice from "./components/BreathingVoice";
import Instructions from "./components/Instructions";
import Panel from "./components/panel";

import VoiceControl from "./components/VoiceControl"; // <— NEW

import "./components/panel.css";

const IntroAudioPath = "/opening_1.wav";
const EndAudioPath = "/ending_1.wav";

export default function App() {
  const [isBreathing, setIsBreathing] = useState(false);
  const [phase, setPhase] = useState("idle");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [mode, setMode] = useState("deep");

  const introRef = useRef(null);
  const endRef = useRef(null);

  const isBreathingRef = useRef(false);
  const introPlayedRef = useRef(false);

  // NEW → VoiceControl reference
  const voiceRef = useRef(null);

  // --------------------------
  // AUDIO INIT
  // --------------------------
  useEffect(() => {
    introRef.current = new Audio(IntroAudioPath);
    introRef.current.preload = "auto";

    endRef.current = new Audio(EndAudioPath);
    endRef.current.preload = "auto";
  }, []);

  // Play intro on first user interaction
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
  // MIC BUTTON HANDLER
  // --------------------------
  const handleMicEnable = () => {
    if (voiceRef.current) {
      voiceRef.current.enableMic(); // <— FIXED!
    }
  };

  // --------------------------
  // ENGINE SELECTOR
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
  // RENDER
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

        {/* The breathing face */}
        <BreathingFace
          phase={phase}
          elapsedTime={elapsedTime}
          isStopped={sessionEnded}
        />

        <Instructions phase={phase} />
        <BreathingVoice phase={phase} />

        {/* VoiceControl (hidden but active) */}
        <VoiceControl
          ref={voiceRef}
          onStart={startBreathing}
          onStop={stopBreathing}
          onReset={resetSession}
          sessionEnded={sessionEnded}
        />
      </div>

      {/* RIGHT PANEL */}
      <div className="right-column">
        <Panel
          layout="right"
          onStartBreathing={startBreathing}
          onStopBreathing={stopBreathing}
          onReset={resetSession}
          onMicEnable={handleMicEnable}
          isStopped={sessionEnded}
        />
      </div>
    </div>
  );
}