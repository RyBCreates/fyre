import { useEffect, useRef, useState } from "react";

type Lap = {
  lapId: number;
  lapNumber: number;
  time: number;
};

export function useStopwatch() {
  const [elapsedMilliseconds, setElapsedMilliseconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const [laps, setLaps] = useState<Lap[]>([]);
  const [lastLapElapsedTime, setLastLapElapsedTime] = useState(0);

  const [currentLap, setCurrentLap] = useState(1);

  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const interval = setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsedMilliseconds(Date.now() - startTimeRef.current);
      }
    }, 50);

    return () => {
      clearInterval(interval);
    };
  }, [isRunning]);

  const startStopwatch = () => {
    if (isRunning) {
      return;
    }
    startTimeRef.current = Date.now() - elapsedMilliseconds;
    setIsRunning(true);
  };

  const pauseStopwatch = () => {
    if (!isRunning || startTimeRef.current === null) {
      return elapsedMilliseconds;
    }

    const elapsedTime = Date.now() - startTimeRef.current;

    startTimeRef.current = null;
    setElapsedMilliseconds(elapsedTime);
    setIsRunning(false);

    return elapsedTime;
  };

  const resetStopwatch = () => {
    setIsRunning(false);
    setElapsedMilliseconds(0);
    startTimeRef.current = null;
    setCurrentLap(1);
    setLaps([]);
    setLastLapElapsedTime(0);
  };

  const increaseLap = () => {
    if (!isRunning || startTimeRef.current === null) {
      return;
    }
    const currentElapsedTime = Date.now() - startTimeRef.current;
    const lapTotalTime = currentElapsedTime - lastLapElapsedTime;

    const nextLap = currentLap + 1;
    const newLap = {
      lapNumber: currentLap,
      lapId: Date.now(),
      time: lapTotalTime,
    };
    setCurrentLap(nextLap);
    setLaps((previous) => [...previous, newLap]);
    setLastLapElapsedTime(currentElapsedTime);
  };

  return {
    elapsedMilliseconds,
    isRunning,
    currentLap,
    laps,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
    increaseLap,
  };
}
