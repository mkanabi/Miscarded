// src/utils/useFlashMessage.js
import { useCallback, useEffect, useRef, useState } from 'react';

// A message that clears itself after `ms`. Safe to call after unmount.
export const useFlashMessage = (ms = 3000) => {
  const [message, setMessage] = useState('');
  const timer = useRef(null);

  const flash = useCallback(
    (text) => {
      clearTimeout(timer.current);
      setMessage(text || '');
      if (text) timer.current = setTimeout(() => setMessage(''), ms);
    },
    [ms],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return [message, flash];
};
