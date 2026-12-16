'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { sitePath } from '@/lib/utils/site-path';
import { positionTooltip } from './position';
import styles from './index.module.css';

type Tip = { title?: string; body: ReactNode; width?: number };

const symbol = { '--tooltip-symbol': `url("${sitePath('/assets/images/tooltip-symbol.svg')}")` } as CSSProperties;

// Mount once on the page that owns the tips. Targets can also live in the shared header.
export default function CursorTooltip({ tips }: { tips: Record<string, Tip> }) {
  const id = useId();
  const [active, setActive] = useState<{ key: string; target: HTMLElement; autoDismiss?: () => void }>();
  const tip = active && tips[active.key];
  const tooltip = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number; cursor?: string }>({ x: 0, y: 0 });

  useEffect(() => {
    let target: HTMLElement | null = null;
    let described: Element | null = null;

    function hide() {
      if (!target) return;
      if (described?.getAttribute('aria-describedby') === id) described.removeAttribute('aria-describedby');
      target = null;
      described = null;
      setActive(undefined);
    }

    function show(event: PointerEvent | FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLElement>('[data-cursor-tip]');
      const key = trigger?.dataset.cursorTip;
      if (!trigger || !key) return;

      if (event instanceof PointerEvent) {
        if (event.pointerType === 'touch' || event.buttons) return;
        pointer.current = { x: event.clientX, y: event.clientY, cursor: getComputedStyle(event.target).cursor };
      }
      if (trigger === target) return;
      if (event.relatedTarget instanceof Node && trigger.contains(event.relatedTarget)) return;

      if (event instanceof FocusEvent) {
        // Focusing search already opens its dropdown, including via the / shortcut.
        if (!event.target.matches(':focus-visible') || event.target.matches('input, textarea, [contenteditable]')) return;
        const rect = event.target.getBoundingClientRect();
        pointer.current = { x: rect.right, y: rect.bottom };
      }

      hide();
      target = trigger;
      described = event instanceof FocusEvent ? event.target : trigger;
      if (!described.hasAttribute('aria-describedby')) described.setAttribute('aria-describedby', id);
      setActive({ key, target: trigger, autoDismiss: event instanceof PointerEvent ? hide : undefined });
    }

    function leave(event: PointerEvent | FocusEvent) {
      if (event.relatedTarget instanceof Node && target?.contains(event.relatedTarget)) return;
      hide();
    }

    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    document.addEventListener('pointerover', show, options);
    document.addEventListener('pointerout', leave, options);
    document.addEventListener('focusin', show, options);
    document.addEventListener('focusout', leave, options);
    document.addEventListener('pointerdown', hide, options);
    document.addEventListener('keydown', hide, options);
    document.addEventListener('scroll', hide, options);
    window.addEventListener('blur', hide, options);
    window.addEventListener('resize', hide, options);
    return () => {
      controller.abort();
      hide();
    };
  }, [id]);

  useLayoutEffect(() => {
    const element = tooltip.current;
    if (!element || !active) return;

    // Only measure on size changes. Pointer movement never re-renders the dashboard.
    const { clientWidth, clientHeight } = document.documentElement;
    let width: number, height: number;
    const place = () => {
      const { x, y, cursor } = pointer.current;
      const { left, top } = positionTooltip(x, y, width, height, clientWidth, clientHeight, cursor);
      element.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    };
    const measure = () => {
      width = element.offsetWidth;
      height = element.offsetHeight;
      place();
    };
    const move = (event: PointerEvent) => {
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
      place();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    active.target.addEventListener('pointermove', move);
    // Start once per hover. Keyboard users can keep reading until focus leaves.
    let fade: Animation | undefined;
    if (active.autoDismiss) {
      fade = element.animate({ opacity: [1, 0] }, {
        delay: 5000,
        duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
        easing: 'ease-out',
        fill: 'forwards',
      });
      fade.onfinish = active.autoDismiss;
    }
    return () => {
      if (fade) {
        fade.onfinish = null;
        fade.cancel();
      }
      observer.disconnect();
      active.target.removeEventListener('pointermove', move);
    };
  }, [active]);

  if (!tip) return null;
  return createPortal(
    <div ref={tooltip} id={id} role="tooltip" style={{ width: tip.width }} className={tip.title ? `${styles.tooltip} ${styles.withTitle}` : styles.tooltip}>
      {tip.title && <div className={styles.heading} style={symbol}>{tip.title}</div>}
      <div className={styles.body}>{tip.body}</div>
    </div>,
    document.body,
  );
}
