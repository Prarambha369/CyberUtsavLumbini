"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export type Slide = { src: string; alt: string };

/**
 * Auto-advancing photo carousel with a pause button. Hovering holds it for as long as the
 * mouse stays; picking a photo or moving keyboard focus in stops it until Play is pressed.
 */
export default function Slideshow({ slides, label, interval = 4000 }: { slides: Slide[]; label: string; interval?: number }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopIfReduced = () => {
      if (reduced.matches) setPlaying(false);
    };
    stopIfReduced();
    reduced.addEventListener("change", stopIfReduced);
    return () => reduced.removeEventListener("change", stopIfReduced);
  }, []);

  useEffect(() => {
    if (!playing || hovered) return;
    const id = setTimeout(() => setActive((prev) => (prev + 1) % slides.length), interval);
    return () => clearTimeout(id);
  }, [active, playing, hovered, slides.length, interval]);

  return (
    <div
      className="slideshow-container"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      // Mouse only: a tap also fires "enter" but never "leave", which would hold the photos forever.
      onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible") && !e.currentTarget.contains(e.relatedTarget)) setPlaying(false);
      }}
    >
      {slides.map((slide, i) => (
        <div key={slide.src} className={`slide${i === active ? " slide-active" : ""}`} aria-hidden={i !== active}>
          <Image src={slide.src} alt={slide.alt} fill sizes="(max-width: 980px) 100vw, 640px" />
        </div>
      ))}
      <div className="slide-dots">
        <button
          type="button"
          className="slide-toggle"
          onClick={() => {
            setPlaying(!playing);
            setHovered(false);
          }}
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"} />
          </svg>
        </button>
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            className="slide-dot"
            onClick={() => {
              setActive(i);
              setPlaying(false);
            }}
            aria-label={`Show photo ${i + 1} of ${slides.length}`}
            aria-current={i === active}
          />
        ))}
      </div>
    </div>
  );
}
