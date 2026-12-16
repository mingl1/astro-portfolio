import { useEffect, useRef } from "react";

/**
 * Homepage craft: pointer ink, title scramble, bio↔row cross-highlight,
 * and a soft entrance. Keeps motion purposeful (Emil: animate less, but better).
 */
export default function HomeAlive() {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".home");
    if (!root) return;
    rootRef.current = root;
    root.dataset.alive = "1";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    // Pointer spotlight — ink pad extends past the column so the wash doesn't clip
    const inkPad = () => {
      const raw = getComputedStyle(root).getPropertyValue("--ink-pad").trim();
      const n = Number.parseFloat(raw);
      if (!Number.isFinite(n)) return 128;
      return raw.endsWith("rem") ? n * 16 : n;
    };
    const onMove = (event: PointerEvent) => {
      if (!fine || reduce) return;
      const rect = root.getBoundingClientRect();
      const pad = inkPad();
      if (
        event.clientX < rect.left - pad ||
        event.clientX > rect.right + pad ||
        event.clientY < rect.top - pad ||
        event.clientY > rect.bottom + pad
      ) {
        return;
      }
      root.style.setProperty("--mx", `${event.clientX - rect.left + pad}px`);
      root.style.setProperty("--my", `${event.clientY - rect.top + pad}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });

    // Title scramble when the whole row is hovered / focused
    const cleanups: Array<() => void> = [];
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    root.querySelectorAll<HTMLElement>(".row").forEach((row) => {
      const el = row.querySelector<HTMLElement>("[data-scramble]");
      if (!el) return;
      const original = el.dataset.scramble || el.textContent || "";
      let frame = 0;
      let raf = 0;

      const scramble = () => {
        if (reduce) return;
        cancelAnimationFrame(raf);
        frame = 0;
        const tick = () => {
          frame += 1;
          const progress = Math.min(1, frame / 14);
          el.textContent = original
            .split("")
            .map((ch, i) => {
              if (ch === " " || ch === "·" || ch === "+" || ch === "★") return ch;
              if (i / original.length < progress) return original[i];
              return glyphs[(Math.random() * glyphs.length) | 0];
            })
            .join("");
          if (progress < 1) raf = requestAnimationFrame(tick);
          else el.textContent = original;
        };
        raf = requestAnimationFrame(tick);
      };

      const restore = () => {
        cancelAnimationFrame(raf);
        el.textContent = original;
      };

      row.addEventListener("pointerenter", scramble);
      row.addEventListener("focus", scramble);
      row.addEventListener("pointerleave", restore);
      row.addEventListener("blur", restore);
      cleanups.push(() => {
        row.removeEventListener("pointerenter", scramble);
        row.removeEventListener("focus", scramble);
        row.removeEventListener("pointerleave", restore);
        row.removeEventListener("blur", restore);
        cancelAnimationFrame(raf);
        el.textContent = original;
      });
    });

    // Bio word chips ↔ project rows (hover highlights; click jumps to the row)
    const chips = root.querySelectorAll<HTMLElement>("[data-probe]");
    chips.forEach((chip) => {
      const id = chip.dataset.probe;
      if (!id) return;
      const activate = () => {
        root.dataset.probe = id;
      };
      const clear = () => {
        if (root.dataset.probe === id) delete root.dataset.probe;
      };
      const jump = (event: Event) => {
        event.preventDefault();
        root.dataset.probe = id;
        root.dataset.pulse = id;
        window.setTimeout(() => {
          if (root.dataset.pulse === id) delete root.dataset.pulse;
        }, 750);
        const target = root.querySelector<HTMLElement>(`[data-row="${id}"] .row`);
        target?.focus({ preventScroll: false });
        target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      };
      chip.addEventListener("pointerenter", activate);
      chip.addEventListener("pointerleave", clear);
      chip.addEventListener("focus", activate);
      chip.addEventListener("blur", clear);
      chip.addEventListener("click", jump);
      cleanups.push(() => {
        chip.removeEventListener("pointerenter", activate);
        chip.removeEventListener("pointerleave", clear);
        chip.removeEventListener("focus", activate);
        chip.removeEventListener("blur", clear);
        chip.removeEventListener("click", jump);
      });
    });

    // Name letter wave on pointer
    const name = root.querySelector<HTMLElement>(".name-letters");
    if (name && !reduce) {
      const letters = Array.from(name.querySelectorAll<HTMLElement>(".ch"));
      const wave = (event: PointerEvent) => {
        const rect = name.getBoundingClientRect();
        const x = event.clientX - rect.left;
        letters.forEach((letter) => {
          const mid = letter.offsetLeft + letter.offsetWidth / 2;
          const dist = Math.abs(x - mid);
          const lift = Math.max(0, 1 - dist / 90);
          letter.style.transform = `translateY(${(-8 * lift).toFixed(2)}px)`;
        });
      };
      const reset = () => {
        letters.forEach((letter) => {
          letter.style.transform = "";
        });
      };
      name.addEventListener("pointermove", wave);
      name.addEventListener("pointerleave", reset);
      cleanups.push(() => {
        name.removeEventListener("pointermove", wave);
        name.removeEventListener("pointerleave", reset);
        reset();
      });
    }

    // Staggered reveal
    if (!reduce) {
      requestAnimationFrame(() => {
        root.dataset.ready = "1";
      });
    } else {
      root.dataset.ready = "1";
    }

    return () => {
      document.removeEventListener("pointermove", onMove);
      cleanups.forEach((fn) => fn());
      delete root.dataset.alive;
      delete root.dataset.ready;
      delete root.dataset.probe;
      delete root.dataset.pulse;
    };
  }, []);

  return null;
}
