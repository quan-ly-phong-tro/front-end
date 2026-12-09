import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import {
  isThemeMode,
  THEME_STORAGE_KEY,
  ThemeContext,
  type ThemeMode,
  type ThemeTransitionOrigin,
} from '@/shared/hooks/useTheme';

interface ViewTransitionLike {
  readonly ready: Promise<void>;
  readonly finished: Promise<void>;
}

type StartViewTransitionFn = (updateCallback: () => void) => ViewTransitionLike;

function getStartViewTransition(): StartViewTransitionFn | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const maybeFn = (document as Document & { readonly startViewTransition?: StartViewTransitionFn })
    .startViewTransition;
  return typeof maybeFn === 'function' ? maybeFn.bind(document) : null;
}

function readStoredTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(raw) ? raw : 'light';
  } catch {
    return 'light';
  }
}

function persistTheme(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Storage may be unavailable in private browsing or restricted embeds.
  }
}

function applyThemeToDocument(mode: ThemeMode): void {
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.dataset.theme = mode;
  root.style.colorScheme = mode;

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', mode === 'dark' ? '#09110E' : '#02794E');
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);

  const commitTheme = useCallback((next: ThemeMode) => {
    persistTheme(next);
    applyThemeToDocument(next);
    setThemeState(next);
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      commitTheme(next);
    },
    [commitTheme],
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const startViewTransition = getStartViewTransition();

      if (!startViewTransition || prefersReducedMotion()) {
        commitTheme(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const startRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const root = document.documentElement;

      const transition = startViewTransition(() => {
        flushSync(() => {
          commitTheme(next);
        });
      });

      void transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(${startRadius}px at ${x}px ${y}px)`,
                `circle(0px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 520,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'forwards',
              pseudoElement: '::view-transition-old(root)',
            },
          );
        })
        .catch(() => {
          // Ignore aborted transitions (e.g. rapid consecutive clicks or tab switch).
        });

      void transition.finished.catch(() => {
        // Ignore rejected finished promise on aborted transitions.
      });
    },
    [theme, commitTheme],
  );

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) {
        return;
      }
      setThemeState(isThemeMode(event.newValue) ? event.newValue : 'light');
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
