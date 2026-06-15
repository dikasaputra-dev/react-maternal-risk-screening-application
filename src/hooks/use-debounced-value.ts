import { useEffect, useState } from "react";

export function useDebouncedValue<T>(value: T, delayMilliseconds = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMilliseconds);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, delayMilliseconds]);

  return debouncedValue;
}
