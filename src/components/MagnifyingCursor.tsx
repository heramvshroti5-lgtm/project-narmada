import React, { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

interface MagnifyingCursorProps {
  enabled: boolean;
}

interface HoveredTextSample {
  before: string;
  focusWord: string;
  after: string;
  isMono: boolean;
}

function extractWordContextAtPoint(
  clientX: number,
  clientY: number,
): HoveredTextSample | null {
  const targetEl = document.elementFromPoint(clientX, clientY);
  if (!targetEl) return null;

  const tagName = targetEl.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return null;
  }

  let textNode: Text | null = null;
  let offset = 0;

  const doc = document as Document & {
    caretPositionFromPoint?: (
      x: number,
      y: number,
    ) => { offsetNode: Node; offset: number } | null;
  };

  if (typeof document.caretRangeFromPoint === 'function') {
    const range = document.caretRangeFromPoint(clientX, clientY);
    if (range && range.startContainer.nodeType === Node.TEXT_NODE) {
      textNode = range.startContainer as Text;
      offset = range.startOffset;
    }
  } else if (typeof doc.caretPositionFromPoint === 'function') {
    const pos = doc.caretPositionFromPoint(clientX, clientY);
    if (pos && pos.offsetNode.nodeType === Node.TEXT_NODE) {
      textNode = pos.offsetNode as Text;
      offset = pos.offset;
    }
  }

  // Fallback for SVG <text> or buttons with direct short text
  if (!textNode) {
    const textCandidate = targetEl.textContent?.trim() ?? '';
    if (
      textCandidate &&
      textCandidate.length <= 42 &&
      targetEl.children.length === 0
    ) {
      const style = window.getComputedStyle(targetEl);
      const isMono = style.fontFamily.toLowerCase().includes('mono');
      return {
        before: '',
        focusWord: textCandidate,
        after: '',
        isMono,
      };
    }
    return null;
  }

  const rawText = textNode.textContent ?? '';
  if (!rawText.trim()) return null;

  // Verify the cursor is actually over the text node's bounding rect (prevents matching empty container margins)
  const parentEl = textNode.parentElement;
  if (!parentEl) return null;
  const rangeCheck = document.createRange();
  rangeCheck.selectNodeContents(textNode);
  const textRect = rangeCheck.getBoundingClientRect();
  if (
    clientX < textRect.left - 8 ||
    clientX > textRect.right + 8 ||
    clientY < textRect.top - 6 ||
    clientY > textRect.bottom + 6
  ) {
    return null;
  }

  // Find token boundaries around offset (supports Latin, numbers, punctuation, and Devanagari)
  const len = rawText.length;
  const clampedOffset = Math.min(Math.max(0, offset), Math.max(0, len - 1));
  const isWordChar = (ch: string) => /[^\s]/.test(ch);

  let start = clampedOffset;
  while (start > 0 && isWordChar(rawText[start - 1])) {
    start--;
  }
  let end = clampedOffset;
  while (end < len && isWordChar(rawText[end])) {
    end++;
  }

  const focusWord = rawText.slice(start, end).trim();
  if (!focusWord) return null;

  // Grab 1-2 neighboring words on each side for natural optical context
  const beforeChunk = rawText.slice(0, start).trimEnd();
  const beforeWords = beforeChunk ? beforeChunk.split(/\s+/).slice(-2).join(' ') : '';

  const afterChunk = rawText.slice(end).trimStart();
  const afterWords = afterChunk ? afterChunk.split(/\s+/).slice(0, 2).join(' ') : '';

  const style = window.getComputedStyle(parentEl);
  const isMono = style.fontFamily.toLowerCase().includes('mono');

  return {
    before: beforeWords,
    focusWord,
    after: afterWords,
    isMono,
  };
}

export const MagnifyingCursor: React.FC<MagnifyingCursorProps> = ({ enabled }) => {
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const loupeRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -200, y: -200 });
  const currentPos = useRef({ x: -200, y: -200 });
  const [isVisible, setIsVisible] = useState(false);
  const [sample, setSample] = useState<HoveredTextSample | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsFinePointer(fine && !reduced);
  }, []);

  useEffect(() => {
    if (!enabled || !isFinePointer) {
      setIsVisible(false);
      setSample(null);
      return;
    }

    let rafId = 0;
    let lastSampleTime = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetPos.current = { x: e.clientX, y: e.clientY };
      if (!isVisible) setIsVisible(true);

      const now = performance.now();
      if (now - lastSampleTime >= 24) {
        lastSampleTime = now;
        const extracted = extractWordContextAtPoint(e.clientX, e.clientY);
        setSample(extracted);
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
      setSample(null);
    };

    const animate = () => {
      const dx = targetPos.current.x - currentPos.current.x;
      const dy = targetPos.current.y - currentPos.current.y;
      currentPos.current.x += dx * 0.32;
      currentPos.current.y += dy * 0.32;

      const x = currentPos.current.x;
      const y = currentPos.current.y;

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (loupeRef.current) {
        loupeRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, isFinePointer, isVisible]);

  if (!enabled || !isFinePointer || !isVisible) {
    return null;
  }

  const hasText = Boolean(sample?.focusWord);

  return (
    <>
      {/* Optical Circular Glass Reticle centered on cursor */}
      <div
        ref={reticleRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9998] will-change-transform"
        style={{ transform: 'translate3d(-200px, -200px, 0)' }}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,border-color,background-color] duration-150 ease-out flex items-center justify-center ${
            hasText
              ? 'w-14 h-14 border-emerald-500/80 dark:border-emerald-400/80 bg-emerald-500/10 backdrop-brightness-110 backdrop-contrast-110 shadow-[0_0_18px_rgba(16,185,129,0.22)]'
              : 'w-8 h-8 border-zinc-400/60 dark:border-zinc-500/60 bg-transparent'
          }`}
        >
          <span className="w-1 h-1 rounded-full bg-emerald-500 dark:bg-emerald-400 opacity-80" />
        </div>
      </div>

      {/* Magnified Text Loupe floating directly above reticle when hovering text */}
      <div
        ref={loupeRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] will-change-transform"
        style={{ transform: 'translate3d(-200px, -200px, 0)' }}
      >
        {hasText && sample && (
          <div className="-translate-x-1/2 -translate-y-[calc(100%+36px)] px-4 py-2 rounded-2xl bg-white/95 dark:bg-[#141418]/95 border border-emerald-500/50 dark:border-emerald-400/50 shadow-2xl backdrop-blur-md max-w-[320px]">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 mb-0.5">
              <Search className="w-3 h-3 shrink-0" />
              <span>1.5x</span>
            </div>
            <div
              className={`text-[19px] leading-snug tracking-tight text-zinc-900 dark:text-[#F4F4F5] whitespace-nowrap overflow-hidden text-ellipsis ${
                sample.isMono ? 'font-mono tabular-nums' : 'font-display'
              }`}
            >
              {sample.before && (
                <span className="text-zinc-400 dark:text-zinc-500 font-normal mr-1.5">
                  {sample.before}
                </span>
              )}
              <span className="font-semibold text-emerald-700 dark:text-emerald-300 underline decoration-emerald-500/60 underline-offset-4">
                {sample.focusWord}
              </span>
              {sample.after && (
                <span className="text-zinc-400 dark:text-zinc-500 font-normal ml-1.5">
                  {sample.after}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
