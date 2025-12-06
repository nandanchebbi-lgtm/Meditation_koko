import { useEffect, useRef } from "react";

export default function FourSevenEightEngine({ isBreathing, setElapsedTime, setPhase }) {
  const elapsedRef = useRef(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!isBreathing) {
      clearInterval(intervalRef.current);
      return;
    }

    const IN = 4; // seconds
    const HOLD = 7;
    const OUT = 8;
    const CYCLE = IN + HOLD + OUT;

    elapsedRef.current = 0;
    setElapsedTime(0);

    intervalRef.current = setInterval(() => {
      elapsedRef.current += 1;
      setElapsedTime(elapsedRef.current);

      const t = elapsedRef.current % CYCLE;

      if (t < IN) setPhase("inhale");
      else if (t < IN + HOLD) setPhase("hold");
      else setPhase("exhale");
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isBreathing, setElapsedTime, setPhase]);

  return null;
}