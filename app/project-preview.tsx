"use client";

import { useRef } from "react";

export function ProjectPreview({ name, caption, ...image }: {
  name: string;
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <figure className="project-preview">
      <button type="button" aria-label={`Enlarge ${name} screenshot`} onClick={() => dialog.current?.showModal()}>
        <img {...image} loading="lazy" />
      </button>
      <figcaption>{caption}</figcaption>
      <dialog ref={dialog} aria-label={`${name} screenshot`} onClick={() => dialog.current?.close()}>
        <button type="button">Close</button>
        <img {...image} loading="lazy" />
      </dialog>
    </figure>
  );
}
