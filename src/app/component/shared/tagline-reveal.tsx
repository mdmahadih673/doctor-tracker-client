"use client";

import { useEffect, useRef } from "react";

export default function TaglineReveal({ text }: { text: string }) {
  const containerRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !("IntersectionObserver" in window)) {
      container?.querySelectorAll(".tagline-word").forEach((word) => word.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "-42% 0px -42% 0px", threshold: 0 });

    const words = container.querySelectorAll(".tagline-word");
    words.forEach((word) => observer.observe(word));
    return () => observer.disconnect();
  }, []);

  return (
    <p ref={containerRef} aria-label={text} className="mx-auto max-w-5xl text-center font-serif text-4xl font-normal leading-tight tracking-[-0.025em] sm:text-5xl lg:text-6xl">
      {text.split(" ").map((word, index) => <span key={`${word}-${index}`} aria-hidden="true" className="tagline-word" style={{ transitionDelay: `${index * 35}ms` }}>{word} </span>)}
    </p>
  );
}
