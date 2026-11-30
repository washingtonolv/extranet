"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/data";

export default function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [i, setI] = useState(0);
  const [pausado, setPausado] = useState(false);
  const n = banners.length;

  useEffect(() => {
    if (n < 2 || pausado) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => clearInterval(t);
  }, [n, pausado]);

  if (!n) return null;

  return (
    <div
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      className="relative h-[200px] overflow-hidden rounded-3xl bg-gradient-to-br from-brand-soft via-teal-300 to-brand shadow-sm sm:h-[240px] lg:h-[clamp(240px,32vh,340px)]"
    >
      {/* Crossfade entre slides: só opacidade, movimento na tela = ease-in-out */}
      {banners.map((b, k) => (
        <Link
          key={b.id}
          href={b.link ?? "#"}
          aria-hidden={k !== i}
          tabIndex={k === i ? 0 : -1}
          style={{ transitionTimingFunction: "var(--ease-in-out)" }}
          className={`absolute inset-0 flex items-center px-16 transition-opacity duration-500 motion-reduce:duration-200 ${k === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          {b.imagem_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.imagem_url} alt={b.titulo} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <h2 className="max-w-xl text-3xl font-bold text-white drop-shadow sm:text-4xl">{b.titulo}</h2>
          )}
        </Link>
      ))}

      {n > 1 && (
        <>
          <button aria-label="Anterior" onClick={() => setI((i - 1 + n) % n)} className="press absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/70 p-2 hover:bg-white active:scale-95">
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Próximo" onClick={() => setI((i + 1) % n)} className="press absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/70 p-2 hover:bg-white active:scale-95">
            <ChevronRight size={18} />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {banners.map((x, k) => (
              <button key={x.id} aria-label={`Banner ${k + 1}`} onClick={() => setI(k)} className={`h-1 rounded transition-[width,background-color] duration-200 ${k === i ? "w-10 bg-white" : "w-6 bg-white/50 hover:bg-white/80"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
