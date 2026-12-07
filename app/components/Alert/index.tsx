"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import styles from "./index.module.css";

type Alert = {
  id: number;
  message: string;
};

type AlertContextValue = {
  show: (message: string) => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);

const AUTO_CLOSE_MS = 5000;
const ANIMATION_MS = 200;

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alert, setAlert] = useState<Alert | null>(null);
  const [visible, setVisible] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const frame = useRef<number | null>(null);

  const clearAll = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };

  const show = useCallback<AlertContextValue["show"]>((message) => {
    clearAll();
    setVisible(false);
    schedule(() => {
      setAlert({ id: Date.now() + Math.random(), message });
      frame.current = requestAnimationFrame(() => {
        frame.current = requestAnimationFrame(() => {
          setVisible(true);
          schedule(() => {
            setVisible(false);
            schedule(() => setAlert(null), ANIMATION_MS);
          }, AUTO_CLOSE_MS);
        });
      });
    }, ANIMATION_MS);
  }, []);

  useEffect(() => clearAll, []);

  return (
    <AlertContext.Provider value={{ show }}>
      {children}
      {alert && (
        <div className={`${styles.alert} ${visible ? styles.visible : ""}`}>
          {alert.message}
        </div>
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlert must be used within AlertProvider");
  return ctx;
}
