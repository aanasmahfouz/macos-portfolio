interface FsDocumentElement extends HTMLElement {
  msRequestFullscreen?: () => Promise<void> | void;
  mozRequestFullScreen?: () => Promise<void> | void;
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface FsDocument extends Document {
  webkitIsFullScreen?: boolean;
  mozFullScreen?: boolean;
  msFullscreenElement?: Element;
  webkitExitFullscreen?: () => Promise<void> | void;
  mozCancelFullScreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
}

export const enterFullScreen = async (): Promise<void> => {
  if (!isFullScreen()) {
    const element = document.documentElement as FsDocumentElement;
    try {
      if (element.requestFullscreen) await element.requestFullscreen();
      else if (element.msRequestFullscreen) await element.msRequestFullscreen();
      else if (element.mozRequestFullScreen) await element.mozRequestFullScreen();
      else if (element.webkitRequestFullscreen) await element.webkitRequestFullscreen();

      if ("keyboard" in navigator && (navigator as any).keyboard?.lock) {
        await (navigator as any).keyboard.lock();
      }
    } catch {
      // Fullscreen or keyboard lock may be blocked by browser policy
    }
  }
};

export const exitFullScreen = (): void => {
  if (isFullScreen()) {
    try {
      if ("keyboard" in navigator && (navigator as any).keyboard?.unlock) {
        (navigator as any).keyboard.unlock();
      }
      const fsDoc = document as FsDocument;
      let res: Promise<void> | void = undefined;
      if (fsDoc.exitFullscreen) res = fsDoc.exitFullscreen();
      else if (fsDoc.webkitExitFullscreen) res = fsDoc.webkitExitFullscreen();
      else if (fsDoc.mozCancelFullScreen) res = fsDoc.mozCancelFullScreen();
      else if (fsDoc.msExitFullscreen) res = fsDoc.msExitFullscreen();
      if (res && typeof (res as Promise<void>).catch === "function") {
        (res as Promise<void>).catch(() => {});
      }
    } catch {
      // Ignore exit fullscreen failures
    }
  }
};

export const isFullScreen = (): boolean => {
  const fsDoc = document as FsDocument;
  return !!(
    fsDoc.fullscreenElement ||
    fsDoc.webkitIsFullScreen ||
    fsDoc.mozFullScreen ||
    fsDoc.msFullscreenElement
  );
};
