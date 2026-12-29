"use client";

import { useSyncExternalStore } from "react";
import {
  HEADER_PLACE,
  WEATHER_PLACE_KEYS,
  type WeatherPlace,
} from "@/lib/weather";

// The place whose weather the visitor wants in the header. Picked on /weather
// and kept in their browser; Tivat until then.
const KEY = "yachtassist-weather-place";
const listeners = new Set<() => void>();
// Also holds the choice when the browser doesn't let us store it.
let current: WeatherPlace | null = null;

export const isWeatherPlace = (value: unknown): value is WeatherPlace =>
  (WEATHER_PLACE_KEYS as readonly unknown[]).includes(value);

function read(): WeatherPlace {
  if (current) return current;
  try {
    const stored = localStorage.getItem(KEY);
    if (isWeatherPlace(stored)) current = stored;
  } catch {
    // Storage is blocked.
  }
  return (current ??= HEADER_PLACE);
}

function subscribe(listener: () => void) {
  // Another tab changed it.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useWeatherPlace = () =>
  useSyncExternalStore(subscribe, read, () => HEADER_PLACE);

export function setWeatherPlace(place: WeatherPlace) {
  current = place;
  try {
    localStorage.setItem(KEY, place);
  } catch {
    // Kept until the page is closed.
  }
  listeners.forEach((listener) => listener());
}
