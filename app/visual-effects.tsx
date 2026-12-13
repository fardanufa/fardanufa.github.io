"use client";

import { useEffect, useRef, useState } from "react";
import { bayer, glyphs, preparePortrait, smooth } from "./mahoraga-scene";

const stack = [
  { name: "TypeScript", src: "/logos/typescript.svg" },
  { name: "JavaScript", src: "/logos/javascript.svg" },
  { name: "React", src: "/logos/react.svg" },
  { name: "Next.js", src: "/logos/nextjs.svg" },
  { name: "Vite", src: "/logos/vite.svg" },
  { name: "Tailwind CSS", src: "/logos/tailwindcss.svg" },
  { name: "Node.js", src: "/logos/nodejs.svg" },
  { name: "Express", src: "/logos/express.svg" },
  { name: "Supabase", src: "/logos/supabase.svg" },
  { name: "PostgreSQL", src: "/logos/postgresql.svg" },
];

export function AsciiScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wheelRef = useRef<HTMLButtonElement>(null);
  const pauseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const wheel = wheelRef.current;
    const pause = pauseRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const hero = wheel?.closest(".hero");
    const heading = hero?.querySelector(".hero-intro");
    const meta = hero?.querySelector(".hero-meta");
    if (!wheel || !canvas || !context || !hero || !heading || !meta || !pause) return;

    // Overlapping spheres form the rim, raised hub, spokes and eight handles.
    const step = Math.PI / 4;
    const points: { x: number; y: number; z: number; radius: number }[] = [];
    const ring = (distance: number, radius: number, z = 0) => {
      const count = Math.ceil(distance * 720);
      for (let i = 0; i < count; i++) {
        const a = i * 2 * Math.PI / count;
        points.push({ x: Math.cos(a) * distance, y: Math.sin(a) * distance, z, radius });
      }
    };
    ring(0.65, 0.068);
    ring(0.15, 0.085);
    ring(0.135, 0.036, 0.078);
    for (let i = 0; i < 8; i++) {
      const x = Math.cos(i * step), y = Math.sin(i * step);
      for (let d = 0.19; d < 0.86; d += 0.008) {
        const radius = 0.037 + 0.018 * Math.cos((d - 0.2) * 7) ** 2;
        points.push({ x: x * d, y: y * d, z: 0, radius });
      }
      points.push({ x: x * 0.86, y: y * 0.86, z: 0, radius: 0.11 });
    }
    let depth = new Float32Array();
    let shading = new Float32Array();
    let pointerX = 0;
    let pointerY = 0;
    let tilt = 0;
    let turn = 0;
    let hovering = false;
    let glow = 0;
    let angle = 0;
    let startAngle = 0;
    let sceneTime = -1;
    let sceneEnd = 4.5;
    let portrait: ReturnType<typeof preparePortrait> | undefined;

    let columns = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let portraitSize = 0;
    let frame = 0;
    let lastFrame = 0;
    let isVisible = false;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let paused = false;
    const staticMode = () => paused || motionPreference.matches;

    const readPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        light: document.documentElement.dataset.theme === "light",
        high: styles.getPropertyValue("--ascii-high").trim() || "#efeee9",
        mid: styles.getPropertyValue("--ascii-mid").trim() || "#b8b6b0",
        low: styles.getPropertyValue("--ascii-low").trim() || "#77746e",
      };
    };

    let palette = readPalette();
    const image = new Image();
    image.onload = () => {
      portrait = preparePortrait(image);
      if (staticMode() && sceneTime >= 0) draw();
    };
    image.onerror = () => {
      endScene();
      wheel.disabled = true;
      wheel.setAttribute("aria-label", "ASCII wheel, portrait unavailable");
      draw();
    };
    const loadPortrait = () => {
      if (!image.src) image.src = "/mahoraga-frames.webp";
    };

    const resize = () => {
      const bounds = wheel.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      // Only the canvas grows. Keep the original square as the wheel's layout anchor.
      width = bounds.width;
      const center = bounds.top + bounds.height / 2;
      const title = heading.getBoundingClientRect();
      const top = title.bottom <= bounds.top ? title.bottom : hero.getBoundingClientRect().top;
      const room = 2 * Math.min(center - top, meta.getBoundingClientRect().top - center);
      const scale = window.innerWidth <= 760 ? 1.1 : window.innerWidth <= 1024 ? 1.15 : 1.25;
      height = Math.max(width, Math.min(width * (scale + 0.035), room - 12));
      portraitSize = height - width * 0.035;
      canvas.style.height = `${height}px`;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      columns = Math.max(96, Math.min(160, Math.floor(width / 3.5)));
      rows = Math.max(8, Math.round(height / width * columns * 0.62));
      depth = new Float32Array(columns * rows);
      shading = new Float32Array(depth.length);
      draw();
    };

    const draw = () => {
      if (!depth.length) return;
      const cellWidth = width / columns;
      const cellHeight = height / rows;
      context.clearRect(0, 0, width, height);
      context.font = `${Math.ceil(cellHeight * 0.9)}px "DM Mono", monospace`;
      context.textAlign = "center";
      context.textBaseline = "middle";

      // Reverse the reveal during the final second, dissolving the shoulders first.
      const phase = portrait ? Math.min(sceneTime, (sceneEnd - sceneTime) * 1.3) : 0;
      const lift = smooth(phase / 0.5);
      const reveal = Math.max(0, Math.min(1, (phase - 0.4) / 0.9));
      const wheelOpacity = 1 - smooth((phase - 0.45) / 0.35);
      if (reveal > 0 && portrait) {
        const drift = smooth(reveal) * width * 0.035;
        const glint = motionPreference.matches ? 0 : smooth((sceneTime - 1) / 1.3) * smooth((3.6 - sceneTime) / 1.3);
        const time = motionPreference.matches ? 0 : sceneTime - 0.4;
        portrait(context, portraitSize, time, reveal, palette.light,
          (width - portraitSize) / 2 + turn * drift, (height - portraitSize) / 2 + tilt * drift, glint);
      }
      if (wheelOpacity === 0) return;

      const pitch = 0.24 + tilt * (1 - lift);
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cyaw = Math.cos(turn * (1 - lift)), syaw = Math.sin(turn * (1 - lift));
      const scale = Math.min(width, height) / 2;
      const dx = cellWidth / scale, dy = cellHeight / scale;
      depth.fill(-Infinity);
      for (const point of points) {
        const { radius } = point;
        const rotatedX = point.x * cos - point.y * sin;
        const rotatedY = point.x * sin + point.y * cos;
        const rotatedZ = rotatedY * sp + point.z * cp;
        const cx = (columns - 1) / 2 + (rotatedX * cyaw + rotatedZ * syaw) / dx;
        const cy = (rows - 1) / 2 + (rotatedY * cp - point.z * sp) / dy;
        const cz = rotatedZ * cyaw - rotatedX * syaw;
        for (let y = Math.max(0, Math.ceil(cy - radius / dy)); y < rows && y <= cy + radius / dy; y++) {
          const ny = (y - cy) * dy;
          const span = Math.sqrt(Math.max(0, radius ** 2 - ny ** 2));
          for (let x = Math.max(0, Math.ceil(cx - span / dx)); x < columns && x <= cx + span / dx; x++) {
            const i = y * columns + x;
            const nx = (x - cx) * dx;
            const nz = Math.sqrt(Math.max(0, span ** 2 - nx ** 2));
            if (cz + nz <= depth[i]) continue;
            depth[i] = cz + nz;
            shading[i] = (-0.47 * nx - 0.59 * ny + nz * 0.66) / radius;
          }
        }
      }
      // Align the hub with the wheel in the supplied 614 x 820 portrait.
      context.save();
      context.globalAlpha = wheelOpacity;
      context.translate(width / 2 + portraitSize * 0.008 * lift, height / 2 - portraitSize * 0.27 * lift);
      const ratio = portraitSize / width;
      context.scale(1 + (0.53 * ratio - 1) * lift, 1 + (0.46 * ratio - 1) * lift);
      context.translate(-width / 2, -height / 2);
      const gold = palette.light ? "#976514" : "#fff0b8";
      const tint = (color: string) => lift ? `color-mix(in srgb, ${color}, ${gold} ${lift * 100}%)` : color;
      const high = tint(palette.high), mid = tint(palette.mid), low = tint(palette.low);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const i = y * columns + x;
          const z = depth[i];
          if (!Number.isFinite(z)) continue;
          const luminance = Math.max(0.18, 0.42 + shading[i] * 0.55 + z * 0.1) + glow * 0.13;
          const level = luminance * (glyphs.length - 1);
          const lower = Math.floor(level);
          const threshold = (bayer[y % 4][x % 4] + 0.5) / 16;
          const index = Math.min(glyphs.length - 1, lower + (level - lower > threshold ? 1 : 0));
          if (index === 0) continue;

          context.fillStyle = index > 16 ? high : index > 9 ? mid : low;
          context.fillText(glyphs[index], (x + 0.5) * cellWidth, (y + 0.5) * cellHeight);
        }
      }
      context.restore();
    };

    const endScene = () => {
      sceneTime = -1;
      delete wheel.dataset.active;
      if (!wheel.disabled) wheel.removeAttribute("aria-label");
    };

    const animate = (time: number) => {
      frame = 0;
      if (!isVisible || document.hidden) return;
      const interval = sceneTime < 0 ? 40 : sceneTime < 0.5 ? 0 : 30;
      if (time - lastFrame >= interval) {
        const elapsed = Math.max(0, Math.min(0.08, (time - lastFrame) / 1000));
        const ease = 1 - Math.exp(-elapsed * 8);
        turn += (pointerX - turn) * ease;
        tilt += (pointerY - tilt) * ease;
        glow += (Number(hovering) - glow) * ease;
        if (sceneTime >= 0) {
          sceneTime += elapsed;
          angle = startAngle + step * smooth(sceneTime / 0.5);
          if (!portrait) sceneTime = Math.min(sceneTime, 0.4);
          if (sceneTime >= sceneEnd) endScene();
        } else {
          angle += elapsed * (0.085 + glow * 0.16);
        }
        draw();
        lastFrame = time;
      }
      frame = window.requestAnimationFrame(animate);
    };

    const start = () => {
      if (!isVisible || document.hidden) return;
      if (staticMode()) {
        draw();
      } else if (!frame) {
        frame = window.requestAnimationFrame(animate);
      }
    };

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) start();
      else stop();
    });
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      start();
    });
    resizeObserver.observe(wheel);
    resizeObserver.observe(hero);
    resizeObserver.observe(heading);
    resizeObserver.observe(meta);

    const resetPointer = () => {
      hovering = false;
      pointerX = pointerY = 0;
    };
    const onPointer = (event: PointerEvent) => {
      if (staticMode() || event.pointerType === "touch") return;
      hovering = true;
      pointerX = event.offsetX / width - 0.5;
      pointerY = event.offsetY / height - 0.5;
    };
    const advanceWheel = () => {
      if (sceneTime >= 0) {
        if (staticMode() || sceneTime < 0.5 || sceneTime >= sceneEnd - 1) {
          endScene();
          draw();
        } else {
          // Reverse the dissolve without skipping ahead in the source animation.
          sceneEnd = sceneTime + Math.min(1, sceneTime / 1.3);
        }
      } else {
        loadPortrait();
        startAngle = angle;
        sceneEnd = 4.5;
        sceneTime = staticMode() ? 1.5 : 0;
        wheel.dataset.active = "true";
        wheel.setAttribute("aria-label", "Return to the ASCII Dharma wheel");
        lastFrame = performance.now();
        if (staticMode()) draw();
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || sceneTime < 0) return;
      endScene();
      draw();
    };
    document.addEventListener("keydown", onEscape);
    wheel.addEventListener("focus", loadPortrait);
    wheel.addEventListener("pointerenter", loadPortrait);
    wheel.addEventListener("click", advanceWheel);
    canvas.addEventListener("pointerenter", onPointer);
    canvas.addEventListener("pointermove", onPointer);
    canvas.addEventListener("pointerleave", resetPointer);
    canvas.addEventListener("pointercancel", resetPointer);
    const onMotionChange = () => {
      resetPointer();
      turn = tilt = glow = 0;
      endScene();
      stop();
      start();
    };
    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };
    const togglePause = () => {
      paused = !paused;
      pause.setAttribute("aria-label", paused ? "Resume wheel animation" : "Pause wheel animation");
      pause.dataset.paused = String(paused);
      if (paused) stop();
      else {
        lastFrame = performance.now();
        start();
      }
    };
    pause.addEventListener("click", togglePause);
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    motionPreference.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    resize();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      image.onload = null;
      image.onerror = null;
      document.removeEventListener("keydown", onEscape);
      pause.removeEventListener("click", togglePause);
      wheel.removeEventListener("focus", loadPortrait);
      wheel.removeEventListener("pointerenter", loadPortrait);
      wheel.removeEventListener("click", advanceWheel);
      canvas.removeEventListener("pointerenter", onPointer);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerleave", resetPointer);
      canvas.removeEventListener("pointercancel", resetPointer);
      motionPreference.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div className="ascii-stage">
      <button ref={wheelRef} className="ascii-screen" type="button">
        <canvas ref={canvasRef} className="ascii-canvas" aria-hidden="true" />
        <span className="adapt-hint">[ <span>Click</span><span>Tap</span> to adapt ]</span>
        <span className="sr-only">Reveal Mahoraga in ASCII</span>
      </button>
      <button ref={pauseRef} className="wheel-toggle" type="button" aria-label="Pause wheel animation">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <path d="M4 3h3v12H4zm7 0h3v12h-3z" />
          <path d="M4 2v14l11-7z" />
        </svg>
      </button>
    </div>
  );
}

export function TechMarquee() {
  const marqueeRef = useRef<HTMLElement>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const element = marqueeRef.current;
    if (!element) return;

    let isInView = false;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setIsMoving(isInView && !motionPreference.matches && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      sync();
    });
    observer.observe(element);

    motionPreference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      observer.disconnect();
      motionPreference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <section
      ref={marqueeRef}
      className={`stack-marquee${isMoving && !isPaused ? " is-moving" : ""}`}
      aria-label="Technologies used across projects"
    >
      <div className="stack-marquee-viewport">
        <div
          className="stack-marquee-track"
          aria-hidden="true"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") event.currentTarget.getAnimations()[0]?.updatePlaybackRate(0.35);
          }}
          onPointerLeave={(event) => event.currentTarget.getAnimations()[0]?.updatePlaybackRate(1)}
        >
          {[0, 1].map((group) => (
            <div className="stack-marquee-group" key={group}>
              {stack.map(({ name, src }) => (
                <span className="stack-marquee-item" key={name}>
                  <img className="stack-marquee-logo" src={src} alt="" />
                  <span className="stack-marquee-name">{name}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button
        className="marquee-toggle"
        type="button"
        aria-label={`${isPaused ? "Resume" : "Pause"} technology marquee`}
        onClick={() => setIsPaused((paused) => !paused)}
      >
        {isPaused ? "Resume" : "Pause"}
      </button>
      <span className="sr-only">{stack.map(({ name }) => name).join(", ")}.</span>
    </section>
  );
}
