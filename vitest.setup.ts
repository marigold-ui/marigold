import '@testing-library/jest-dom/vitest';

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateReducedMotion: (reducedMotion: 'reduce' | null) => Promise<void>;
  }
}
