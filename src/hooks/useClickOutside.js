import { useEffect, useRef } from 'react';

/**
 * Calls `handler` when a pointer press happens outside `ref`.
 * Handler identity is kept in a ref so re-renders never resubscribe.
 */
export default function useClickOutside(ref, handler) {
  const saved = useRef(handler);
  useEffect(() => {
    saved.current = handler;
  }, [handler]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) saved.current(e);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [ref]);
}
