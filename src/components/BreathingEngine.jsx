import { useEffect, useRef } from "react";

export default function BreathingEngine({
  isBreathing,
  elapsedTime,
  setElapsedTime,
  stopBreathing,
  setPhase,
}) {
  const phaseIndex = useRef(0);
  const timeoutRef = useRef(null);

  // BREATHING CYCLE PHASES
  const phases = [
    { name: "inhale", duration: 4000 },
    { name: "hold", duration: 3000 },
    { name: "exhale", duration: 4000 },
  ];

  // TIMER EFFECT (10 minutes)
  useEffect(() => {
    if (!isBreathing) return;

    const timer = setInterval(() => {
      setElapsedTime((t) => {
        if (t >= 600) {
          stopBreathing();
          return t;
        }
        return t + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBreathing]);

  // BREATHING PHASE CYCLE EFFECT
  useEffect(() => {
    if (!isBreathing) {
      setPhase("idle");
      clearTimeout(timeoutRef.current);
      return;
    }

    function runPhase(index) {
      const phase = phases[index];
      setPhase(phase.name);

      timeoutRef.current = setTimeout(() => {
        const nextIndex = (index + 1) % phases.length;
        phaseIndex.current = nextIndex;
        runPhase(nextIndex);
      }, phase.duration);
    }

    phaseIndex.current = 0;
    runPhase(0);

    return () => clearTimeout(timeoutRef.current);
  }, [isBreathing]);

  return <></>;
}