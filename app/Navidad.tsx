"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Navidad.module.css";

// El sitio se exporta como HTML estático. Comprobamos la fecha al visitarlo.
function esNavidad() {
  const fecha = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santo_Domingo", month: "numeric", day: "numeric",
  });
  const [mes, dia] = fecha.format().split("/").map(Number);
  return mes === 12 || (mes === 1 && dia <= 6);
}

// Solo las páginas públicas incluyen el encabezado del sitio.
export function TemporadaNavidena() {
  useEffect(() => {
    if (!esNavidad()) return;
    const root = document.documentElement;
    root.classList.add(styles.temporada);
    return () => root.classList.remove(styles.temporada);
  }, []);
  return null;
}

const luces = [
  [30, 23, 15, "#ffa632"], [72, 34, 9, "#ef6684"], [114, 40, 4, "#91bd43"],
  [186, 40, -4, "#ef6684"], [228, 34, -9, "#ffb332"], [270, 23, -15, "#91bd43"],
] as const;

function Guirnalda() {
  return (
    <svg className={styles.guirnalda} viewBox="0 0 600 80" fill="none">
      <defs>
        <path id="acebo" d="M0 0Q-12-1-16-9Q-21-4-33-9Q-30 0-40 5Q-27 5-24 12Q-14 5-9 10Q-8 3 0 0Z" />
        <radialGradient id="brillo">
          <stop stopColor="#fff" />
          <stop offset=".4" stopColor="#fff5b2" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffd465" stopOpacity="0" />
        </radialGradient>
      </defs>
      {[0, 300].map((inicio) => (
        <g key={inicio} transform={`translate(${inicio} 0)`}>
          <path d="M0 12Q150 72 300 12" stroke="#647849" strokeWidth="1.6" />
          <circle cy="12" r="4" fill="#d7a13c" />
          {luces.map(([x, y, angulo, color], i) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${angulo})`}>
              <rect x="-3.5" y="-1" width="7" height="7" rx="1.5" fill="#52643c" />
              <ellipse cy="12" rx="6.5" ry="9" fill={color} />
              <circle cy="12" r="21" fill="url(#brillo)" className={styles.brillo} style={{ animationDelay: `${i * 160}ms` }} />
              <ellipse cy="11" rx="2.5" ry="4.5" fill="#fffdf2" />
            </g>
          ))}
          <path d="M150 42V53" stroke="#a87c32" strokeWidth="1.5" />
          <path d="M150 50l4 9 10 1-7.5 7 2 10-8.5-5-8.5 5 2-10-7.5-7 10-1Z" fill="#ffcd55" stroke="#d99821" />
          <path d="M150 57l2 5 5 1-5 2-2 5-2-5-5-2 5-1Z" fill="#fff8d6" />
        </g>
      ))}
      <circle cx="600" cy="12" r="4" fill="#d7a13c" />
      <g transform="translate(300 14)">
        <use href="#acebo" fill="#4f813a" />
        <use href="#acebo" transform="scale(-1 1)" fill="#71a441" />
        <path d="M-28 2Q0-1 28 2" stroke="#cadc82" strokeWidth="1.5" />
        <circle cx="-6" cy="-3" r="6" fill="#d6415d" />
        <circle cx="6" cy="-3" r="6" fill="#f46a83" />
        <circle cy="6" r="6" fill="#eb4756" />
      </g>
    </svg>
  );
}

export default function Navidad() {
  const marco = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!marco.current || !esNavidad() || !("IntersectionObserver" in window)) return;
    // En móviles esperamos a que se vea la foto antes de iniciar la nevada.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    observer.observe(marco.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={marco} className={`portrait-frame ${styles.navidad}`} aria-hidden="true">
      {visible && <>
        <Guirnalda />
        {[8, 92, 23, 80, 14, 96, 4, 76, 19, 87, 10, 94].map((x, i) => (
          <span key={x} className={styles.copo} style={{ left: `${x}%`, animationDelay: `${i * 160}ms` }}>
            {(i === 4 || i === 7) && (
              <svg width="16" height="16" viewBox="-10 -10 20 20" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round">
                {[0, 60, 120].map((angulo) => (
                  <path key={angulo} transform={`rotate(${angulo})`} d="M0-9V9M-3-7L0-4 3-7M-3 7L0 4 3 7" />
                ))}
              </svg>
            )}
          </span>
        ))}
      </>}
    </div>
  );
}
