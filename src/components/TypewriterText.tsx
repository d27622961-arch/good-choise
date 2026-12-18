import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../utils/useBoutiqueMotion';

gsap.registerPlugin(ScrollTrigger);

export interface TypewriterTextProps {
  text: string;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
  className?: string;
  triggerOnScroll?: boolean;
  delay?: number;
  speed?: number; // characters per second
  duration?: number; // explicit duration override in seconds
  cursorVariant?: 'luxury' | 'gold';
  keepCursor?: boolean;
  hideCursorOnComplete?: boolean;
  resetKey?: string | number;
  truncateLine?: boolean;
  block?: boolean;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  as: Tag = 'span',
  className = '',
  triggerOnScroll = true,
  delay = 0,
  speed = 40,
  duration,
  cursorVariant = 'luxury',
  keepCursor = false,
  hideCursorOnComplete = true,
  resetKey,
  truncateLine = false,
  block = false,
}) => {
  const reduced = prefersReducedMotion();
  const rootRef = useRef<HTMLElement | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(() => (reduced ? text.length : 0));
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [completed, setCompleted] = useState<boolean>(() => reduced);

  useEffect(() => {
    if (reduced || !text) {
      setVisibleCount(text.length);
      setIsTyping(false);
      setCompleted(true);
      return;
    }

    const el = rootRef.current;
    if (!el) return;

    setVisibleCount(0);
    setIsTyping(false);
    setCompleted(false);

    const totalChars = text.length;
    const tweenDuration =
      typeof duration === 'number'
        ? Math.max(0.18, duration)
        : Math.min(2.2, Math.max(0.28, totalChars / Math.max(12, speed)));

    const proxy = { count: 0 };
    let lastCount = -1;

    const ctx = gsap.context(() => {
      const tweenConfig: gsap.TweenVars = {
        count: totalChars,
        duration: tweenDuration,
        delay,
        ease: 'none',
        onStart: () => {
          setIsTyping(true);
        },
        onUpdate: () => {
          const next = Math.min(totalChars, Math.floor(proxy.count));
          if (next !== lastCount) {
            lastCount = next;
            setVisibleCount(next);
          }
        },
        onComplete: () => {
          setVisibleCount(totalChars);
          setCompleted(true);
          if (!keepCursor && hideCursorOnComplete) {
            setIsTyping(false);
          }
        },
      };

      if (triggerOnScroll) {
        tweenConfig.scrollTrigger = {
          trigger: el,
          start: 'top 93%',
          once: true,
        };
      }

      gsap.to(proxy, tweenConfig);
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [text, triggerOnScroll, delay, speed, duration, keepCursor, hideCursorOnComplete, resetKey, reduced]);

  const showCursor = !reduced && isTyping && (keepCursor || !completed || !hideCursorOnComplete);
  const displayedText = completed ? text : text.slice(0, visibleCount);

  const layoutDisplay = truncateLine
    ? 'block w-full'
    : block
      ? 'block w-full'
      : 'inline-block';

  const reserveClass = truncateLine
    ? 'invisible pointer-events-none select-none block truncate'
    : 'invisible pointer-events-none select-none block';

  const overlayClass = truncateLine
    ? 'absolute inset-0 block truncate'
    : 'absolute inset-0 block';

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        rootRef.current = node;
      }}
      className={`relative ${layoutDisplay} ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span className={reserveClass} aria-hidden="true">
        {text}
      </span>
      <span className={overlayClass} aria-hidden="true">
        {displayedText}
        {showCursor && (
          <span
            className={`hc-typing-cursor ${
              cursorVariant === 'gold' ? 'hc-typing-cursor--gold' : ''
            }`}
          />
        )}
      </span>
    </Tag>
  );
};
