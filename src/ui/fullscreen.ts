// Fullscreen API utilities with vendor prefix support

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void>;
}

export function isFullscreen(): boolean {
  const doc = document as FullscreenDocument;
  return !!(document.fullscreenElement || doc.webkitFullscreenElement);
}

export async function enterFullscreen(element: HTMLElement = document.documentElement): Promise<void> {
  const el = element as FullscreenElement;

  try {
    if (el.requestFullscreen) {
      await el.requestFullscreen();
    } else if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
    }
  } catch (err) {
    console.warn('Failed to enter fullscreen:', err);
  }
}

export async function exitFullscreen(): Promise<void> {
  const doc = document as FullscreenDocument;

  try {
    if (document.exitFullscreen) {
      await document.exitFullscreen();
    } else if (doc.webkitExitFullscreen) {
      await doc.webkitExitFullscreen();
    }
  } catch (err) {
    console.warn('Failed to exit fullscreen:', err);
  }
}

export async function toggleFullscreen(element?: HTMLElement): Promise<boolean> {
  if (isFullscreen()) {
    await exitFullscreen();
    return false;
  } else {
    await enterFullscreen(element);
    return true;
  }
}

export function onFullscreenChange(callback: (isFullscreen: boolean) => void): () => void {
  const handler = () => callback(isFullscreen());

  document.addEventListener('fullscreenchange', handler);
  document.addEventListener('webkitfullscreenchange', handler);

  return () => {
    document.removeEventListener('fullscreenchange', handler);
    document.removeEventListener('webkitfullscreenchange', handler);
  };
}
