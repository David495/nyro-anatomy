"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const AnatomyScene = dynamic(() => import("./hero-anatomy-scene"), {
  ssr: false,
  loading: () => <HeroFallback />,
});

function HeroFallback() {
  return (
    <div className="relative grid h-[390px] w-full place-items-center overflow-hidden rounded-[28px] border border-[#55D6D0]/15 bg-[#12243a]/70 sm:h-[470px]">
      <div className="absolute h-64 w-64 rounded-full bg-[#16B8A6]/10 blur-3xl" />
      <svg viewBox="0 0 240 420" role="img" aria-label="Human anatomy preview" className="relative z-10 h-[88%] max-w-full opacity-80">
        <g fill="#b98570" stroke="#e0b7a0" strokeOpacity=".28" strokeWidth="2">
          <circle cx="120" cy="43" r="25" />
          <path d="M104 72 L91 82 Q75 88 73 111 L80 190 Q83 207 98 207 L142 207 Q157 207 160 190 L167 111 Q165 88 149 82 L136 72Z" />
          <path d="M78 91 Q59 91 55 111 L38 204 Q35 222 48 225 Q61 227 66 210 L91 126Z" />
          <path d="M162 91 Q181 91 185 111 L202 204 Q205 222 192 225 Q179 227 174 210 L149 126Z" />
          <path d="M96 205 L144 205 L151 286 L139 397 Q137 408 124 408 L115 408 Q103 408 102 397 L89 286Z" />
        </g>
        <g fill="none" stroke="#55D6D0" strokeWidth="5" strokeLinecap="round" opacity=".9">
          <path d="M120 89 L120 194 M98 110 Q120 130 142 110 M101 212 L107 280 M139 212 L133 280 M107 280 L111 385 M133 280 L129 385" />
        </g>
      </svg>
      <span className="absolute bottom-5 text-[10px] font-bold tracking-[.22em] text-[#8dbdbd]">LOADING INTERACTIVE ANATOMY</span>
    </div>
  );
}

export default function HeroAnatomy() {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={host} className="w-full">
    {visible ? <AnatomyScene /> : <HeroFallback />}
  </div>;
}
