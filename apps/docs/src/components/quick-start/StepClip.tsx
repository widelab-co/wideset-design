import { RiPauseLine, RiPlayLine } from '@remixicon/react';
import { cn, IconButton } from '@wideset/react';
import { useEffect, useRef, useState } from 'react';

import { isDark, onAppearanceChange } from '../../lib/theme';

/**
 * A step's clip on its tile (Step.astro): muted and looped, in the page's theme, playing only
 * while on screen. It shows once it has a frame, so the poster holds the tile until then. The
 * corner button, shown on hover and on focus, pauses it on that frame and plays it again. Under
 * reduced motion there is neither: the poster stays.
 */
export default function StepClip({ light, dark }: { light?: string; dark?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [pageDark, setPageDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [framed, setFramed] = useState<string | null>(null);

  useEffect(() => {
    setPageDark(document.documentElement.classList.contains('dark'));
    return onAppearanceChange((value) => setPageDark(isDark(value)));
  }, []);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const src = (pageDark ? dark : light) ?? '';
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (!src || reduced || !onScreen || paused) {
      element.pause();
      return;
    }
    if (element.getAttribute('src') !== src) element.src = src;
    element.muted = true;
    element.play().catch(() => {});
  }, [src, reduced, onScreen, paused]);

  return (
    <>
      <video
        ref={video}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        tabIndex={-1}
        onPlaying={(event) => setFramed(event.currentTarget.getAttribute('src'))}
        className={cn(
          'absolute inset-0 size-full object-cover',
          (reduced || !src || framed !== src) && 'opacity-0',
        )}
      />
      {src && !reduced && (
        <div className="absolute right-ws-5 bottom-ws-5 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:hidden [@media(hover:none)]:opacity-100">
          <IconButton
            icon={paused ? RiPlayLine : RiPauseLine}
            size="sm"
            preset="ghost"
            variant="secondary"
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            onClick={() => setPaused((value) => !value)}
          />
        </div>
      )}
    </>
  );
}
