import { useEffect, useRef, useState } from 'react';
import { navigate, type YearRange } from '../domain/viewport';

export function useAtlasNavigation(initial: YearRange, bounds: YearRange) {
  const plot = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState(initial);
  const [width, setWidth] = useState(320);
  const current = useRef(initial);
  const target = useRef(initial);
  const frame = useRef(0);

  function update(next: YearRange, smooth = true) {
    target.current = next;
    cancelAnimationFrame(frame.current);
    function draw() {
      const previous = current.current;
      const moving = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        Math.max(Math.abs(previous[0] - next[0]), Math.abs(previous[1] - next[1])) > .001;
      current.current = moving ? [previous[0] + (next[0] - previous[0]) * .32,
        previous[1] + (next[1] - previous[1]) * .32] : next;
      setRange(current.current);
      if (moving) frame.current = requestAnimationFrame(draw);
    }
    draw();
  }

  useEffect(() => {
    const node = plot.current!;
    const observer = new ResizeObserver(() => setWidth(node.getBoundingClientRect().width));
    observer.observe(node);
    function wheel(event: WheelEvent) {
      const box = node.getBoundingClientRect();
      if (!box.width) return;
      const base = target.current;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? box.width : 1;
      const delta = unit * (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY);
      const zoom = event.ctrlKey || event.metaKey;
      const next = navigate(base, bounds, zoom ? Math.exp(Math.max(-2, Math.min(2, delta * .004))) : 1,
        (event.clientX - box.left) / box.width, zoom ? 0 : delta * (base[1] - base[0]) / box.width);
      if (!zoom && next[0] === base[0]) return;
      event.preventDefault();
      update(next);
    }

    const pointers = new Map<number, { x: number; y: number }>();
    let moved = false;
    let blockClick = false;
    function down(event: PointerEvent) {
      if (event.button !== 0) return;
      if (pointers.size === 0) {
        moved = false;
        blockClick = false;
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    function move(event: PointerEvent) {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      const box = node.getBoundingClientRect();
      const dx = event.clientX - previous.x;
      const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
      if (!other && !moved && Math.abs(dx) < 5) return;
      if (!box.width) return;
      moved = true;
      node.setPointerCapture(event.pointerId);
      const base = current.current;
      let factor = 1;
      let anchorX = previous.x;
      let translation = dx;
      if (other) {
        const oldDistance = Math.hypot(previous.x - other.x, previous.y - other.y);
        const distance = Math.hypot(event.clientX - other.x, event.clientY - other.y);
        if (distance < 2 || oldDistance < 2) return;
        factor = oldDistance / distance;
        anchorX = (previous.x + other.x) / 2;
        translation /= 2;
      }
      const scaled = navigate(base, bounds, factor, (anchorX - box.left) / box.width);
      update(navigate(scaled, bounds, 1, 0, -translation * (scaled[1] - scaled[0]) / box.width), false);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    function end(event: PointerEvent) {
      if (pointers.delete(event.pointerId) && moved) blockClick = true;
    }
    function click(event: MouseEvent) {
      if (blockClick && event.detail > 0) {
        event.stopPropagation();
        event.preventDefault();
        blockClick = false;
      }
    }
    node.addEventListener('wheel', wheel, { passive: false });
    node.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    node.addEventListener('click', click, true);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      node.removeEventListener('wheel', wheel);
      node.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      node.removeEventListener('click', click, true);
    };
  }, [bounds]);

  function step(factor: number, fraction = 0) {
    const base = target.current;
    update(navigate(base, bounds, factor, .5, fraction * (base[1] - base[0])));
  }
  return { plot, width, range, step };
}
