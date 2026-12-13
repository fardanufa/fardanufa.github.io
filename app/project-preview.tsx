"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

export function ProjectPreview({ name, caption, ...image }: {
  name: string;
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const view = viewport.current!;
    // A native fling after a fast drag can swallow the next tap on Close.
    const preventFling = (event: TouchEvent) => event.preventDefault();
    view.addEventListener("touchmove", preventFling, { passive: false });
    return () => view.removeEventListener("touchmove", preventFling);
  }, []);

  function setScale(value: number, x?: number, y?: number) {
    const view = viewport.current!;
    const img = view.querySelector("img")!;
    const scale = Math.max(1, Math.min(4, value));
    const ratio = scale * view.clientWidth / img.offsetWidth;
    const cx = x ?? view.clientWidth / 2;
    const cy = y ?? view.clientHeight / 2;
    // Keep the detail under the fingers stationary as the image grows.
    const left = (view.scrollLeft + cx) * ratio - cx;
    const top = (view.scrollTop + cy - img.offsetTop) * ratio - cy;
    img.style.width = `${scale * 100}%`;
    view.scrollLeft = left;
    view.scrollTop = top + img.offsetTop;
    setZoom(scale);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = pointers.current;
    const last = active.get(event.pointerId);
    if (!last) return;
    const view = event.currentTarget;
    const { clientX: x, clientY: y } = event;
    if (active.size === 1) {
      view.scrollBy(last.x - x, last.y - y);
    } else {
      const other = [...active.values()].find(point => point !== last)!;
      const distance = Math.hypot(last.x - other.x, last.y - other.y);
      const bounds = view.getBoundingClientRect();
      const current = view.querySelector("img")!.offsetWidth / view.clientWidth;
      if (distance > 0) setScale(current * Math.hypot(x - other.x, y - other.y) / distance,
        (x + other.x) / 2 - bounds.left, (y + other.y) / 2 - bounds.top);
    }
    active.set(event.pointerId, { x, y });
  }

  return (
    <figure className="project-preview">
      <button type="button" aria-label={`Enlarge ${name} screenshot`} onClick={() => {
        dialog.current?.showModal();
        setScale(1);
        viewport.current?.scrollTo(0, 0);
      }}>
        <img {...image} loading="lazy" />
      </button>
      <figcaption>{caption}</figcaption>
      <dialog ref={dialog} aria-label={`${name} screenshot`} data-lenis-prevent onClose={() => pointers.current.clear()}>
        <div className="viewer-tools">
          <span>{name}</span>
          <button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setScale(zoom - 0.5)}>−</button>
          <button type="button" aria-label="Reset zoom" onClick={() => setScale(1)}>{Math.round(zoom * 100)}%</button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= 4} onClick={() => setScale(zoom + 0.5)}>+</button>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <div className="viewer-image" ref={viewport} tabIndex={0} role="region" aria-label="Scrollable screenshot"
          onPointerDown={(event) => {
            if (event.button !== 0 || pointers.current.size >= 2) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          }}
          onPointerMove={move}
          onLostPointerCapture={event => pointers.current.delete(event.pointerId)}
        >
          <img {...image} loading="lazy" draggable={false} />
        </div>
      </dialog>
    </figure>
  );
}
