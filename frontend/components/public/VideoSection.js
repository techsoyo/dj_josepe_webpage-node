"use client";

/*
 * VideoSection optimizado:
 * - Carga GSAP/ScrollTrigger bajo demanda (requestIdleCallback/setTimeout)
 * - Respeta prefers-reduced-motion
 * - Limpieza completa de ScrollTriggers/timelines
 * - Video con preload="metadata" + poster para mejorar el primer paint
 */

import { useEffect, useRef } from "react";
import { Montserrat } from "next/font/google";

const montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "700"] });

export default function VideoSection() {
  const videoRef = useRef(null);
  const triggerRef = useRef(null);
  const textContainerRef = useRef(null);
  const aboutSectionRef = useRef(null);

  useEffect(() => {
    let ctx; // gsap.context
    let mounted = true;
    let resizeHandler;

    // Respeta preferencias del usuario (reduce motion)
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Helper para planificar trabajo pesado tras el primer paint
    const scheduleIdle = (cb) => {
      if (typeof window !== "undefined" && "requestIdleCallback" in window) {
        window.requestIdleCallback(cb, { timeout: 1200 });
      } else {
        setTimeout(cb, 0);
      }
    };

    // Autoplay seguro del video (no romper si el navegador lo bloquea)
    if (videoRef.current) {
      const v = videoRef.current;
      v.muted = true;
      v.playsInline = true;
      v.play().catch(() => { });
    }

    if (!prefersReduced) {
      scheduleIdle(async () => {
        if (!mounted) return;

        // Import dinámico SOLO en cliente
        const gsapMod = await import("gsap");
        const stMod = await import("gsap/ScrollTrigger");
        const gsap = gsapMod.gsap || gsapMod.default || gsapMod;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);

        if (!mounted) return;

        // Encapsular animaciones en el nodo raíz para revert limpio
        ctx = gsap.context(() => {
          if (!textContainerRef.current || !triggerRef.current) return;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: triggerRef.current,
              scrub: true,
              start: "top top",
              end: "bottom top",
            },
          });

          // Usar función para leer viewport en tiempo de ejecución
          tl.to(textContainerRef.current, { y: () => -window.innerHeight }, 0);

          // Animación de entrada para la sección "Sobre mí"
          if (aboutSectionRef.current) {
            gsap.fromTo(
              aboutSectionRef.current,
              { opacity: 0, y: 100 },
              {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: aboutSectionRef.current,
                  start: "top 80%",
                  end: "bottom 20%",
                  toggleActions: "play none none reverse",
                  onEnter: () => {
                    const aboutContainer =
                      aboutSectionRef.current?.querySelector(".about-container");
                    if (aboutContainer) aboutContainer.classList.add("slide-in");
                  },
                },
              }
            );
          }

          // Recalcular medidas en resize (móviles/teclado virtual)
          resizeHandler = () => ScrollTrigger.refresh();
          window.addEventListener("resize", resizeHandler);
        }, triggerRef);
      });
    }

    return () => {
      mounted = false;
      if (resizeHandler) window.removeEventListener("resize", resizeHandler);
      ctx?.revert(); // limpia timelines + ScrollTriggers
    };
  }, []);

  return (
    <div id="video-component">
      {/* Sección del Video con Texto DJ JOSEPE */}
      <div ref={triggerRef} className="video-section">
        <video
          ref={videoRef}
          src="/video-dj.mp4"
          loop
          autoPlay
          muted
          playsInline
          preload="metadata"
          poster="/video-poster.jpg"
        />
        <div ref={textContainerRef} className="video-copy">
          <h5 id="dj" className={montserrat.className} style={{ fontWeight: 400 }}>
            DJ
          </h5>
          <h5 id="josepe" className={montserrat.className} style={{ fontWeight: 700 }}>
            JOSEPE
          </h5>
        </div>
      </div>

      {/* —— SOBRE MÍ (compacto) —— */}
      <div className="sobre-mi-section" ref={aboutSectionRef} style={{
        opacity: 0,
        transform: 'translateY(100px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease'
      }}>
        <div className="about-hero d-flex align-items-center justify-content-center text-center py-5">
          <div className="container">
            <h1 className="display-4 fw-bold">Sobre Mí</h1>
            <p className="lead mb-0">Identidad, estilo y directo</p>
          </div>
        </div>

        <div className="section bg-light text-dark about-container">
          <div className="container">
            {/* Intro breve */}
            <div className="row mb-5">
              <div className="col-lg-8 mx-auto text-center">
                <p className="lead">
                  Soy <strong>Josepe</strong>, DJ en Barcelona. Combino enfoque <strong>estratégico + artístico</strong> y
                  crezco de forma <strong>orgánica</strong> en la escena.
                </p>
              </div>
            </div>

            {/* Grid de iconos */}
            <div className="row g-4 about-content">
              <div className="col-md-6 col-lg-4">
                <div className="p-4 h-100 rounded shadow-sm text-center bg-white">
                  <i className="fas fa-record-vinyl fa-2x text-warning mb-3"></i>
                  <h4 className="fw-bold mb-2">Estilo (3 etapas)</h4>
                  <ul className="list-unstyled mb-0 small text-start">
                    <li>🏠 House clásico (2022–23): deep/funky, 120–127 BPM</li>
                    <li>⚡ Tecno experimental (2023–24): tech/prog industrial</li>
                    <li>🌍 Fusión actual (2024–25): afro, nu-disco, melodic</li>
                  </ul>
                </div>
              </div>

              <div className="col-md-6 col-lg-4">
                <div className="p-4 h-100 rounded shadow-sm text-center bg-white">
                  <i className="fas fa-sliders-h fa-2x text-warning mb-3"></i>
                  <h4 className="fw-bold mb-2">Equipo & Método</h4>
                  <p className="mb-0 small">
                    <strong>CDJ-3000</strong> + <strong>XONE:96</strong>. Técnica cuidada y curiosidad tech
                    (incluye pruebas con <strong>IA</strong>).
                  </p>
                </div>
              </div>

              <div className="col-md-6 col-lg-4">
                <div className="p-4 h-100 rounded shadow-sm text-center bg-white">
                  <i className="fas fa-headphones fa-2x text-warning mb-3"></i>
                  <h4 className="fw-bold mb-2">Plataformas</h4>
                  <p className="mb-0 small">
                    <strong>50+</strong> sets en SoundCloud, nuevas mezclas cada ~<strong>2 meses</strong>,
                    <strong> 15k+</strong> reproducciones.
                  </p>
                </div>
              </div>

              <div className="col-md-6 col-lg-4">
                <div className="p-4 h-100 rounded shadow-sm text-center bg-white">
                  <i className="fas fa-bolt fa-2x text-warning mb-3"></i>
                  <h4 className="fw-bold mb-2">Directo</h4>
                  <p className="mb-0 small">
                    2–3 shows/mes en BCN; eventos como <strong>Latin Underground</strong> y B2B con colectivos locales.
                  </p>
                </div>
              </div>

              <div className="col-md-6 col-lg-4">
                <div className="p-4 h-100 rounded shadow-sm text-center bg-white">
                  <i className="fas fa-star fa-2x text-warning mb-3"></i>
                  <h4 className="fw-bold mb-2">Referentes</h4>
                  <p className="mb-0 small">
                    <strong>Honey Dijon</strong>, <strong>Black Coffee</strong>, <strong>Louie Vega</strong>, <strong>Bedouin</strong>.
                  </p>
                </div>
              </div>

              <div className="col-md-6 col-lg-4">
                <div className="p-4 h-100 rounded shadow-sm text-center bg-white">
                  <i className="fas fa-chart-line fa-2x text-warning mb-3"></i>
                  <h4 className="fw-bold mb-2">Estrategia</h4>
                  <p className="mb-0 small">
                    Instagram + SoundCloud para el lado artístico; LinkedIn para lo profesional.
                    Foco en <strong>experiencia en vivo</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="text-center mt-5">
              <a href="/contact" className="btn btn-warning btn-lg me-3">
                <i className="fas fa-envelope me-2"></i> Contacto
              </a>
              <a href="/sets" className="btn btn-outline-dark btn-lg">
                <i className="fas fa-music me-2"></i> Escuchar Sets
              </a>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        /* —— Sección video —— */
        #video-component .video-section {
          overflow: hidden;
          position: relative;
          width: 100%;
          height: 200vh;
        }

        #video-component .video-section video {
          width: 100%;
          height: 100vh;
          object-fit: cover;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1;
          pointer-events: none;
        }

        #video-component .video-copy {
          height: 100vh;
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          right: 0;
          margin-left: -8vw;
          line-height: 1.0;
          background-color: rgb(8, 8, 8);
          user-select: none;
          mix-blend-mode: multiply;
          display: flex;
          flex-direction: column;
          justify-content: center;
          z-index: 5;
        }

        #video-component h5 {
          color: #ffffff;
          letter-spacing: 1vw;
          margin: 0;
          transform-origin: center;
        }

        #video-component #dj {
          color: #ffffff;
          font-weight: 400;
          letter-spacing: 0.5vw;
          margin: 0;
          padding-left: 60vw;
          transform: scaleY(1.1);
          transform-origin: center;
          font-size: 13vw;
        }

        #video-component #josepe {
          color: #ffffff;
          font-weight: 700;
          letter-spacing: 0.5vw;
          margin: 0;
          padding-left: 15vw;
          padding-bottom: 5vh;
          transform: scaleX(1.2) scaleY(1.7);
          transform-origin: center;
          font-size: 20vw;
        }

        @media (max-width: 768px) {
          #video-component #dj {
            padding-left: 50vw;
            letter-spacing: 2vw;
            font-size: 20vw;
          }
          #video-component #josepe {
            padding-left: 10vw;
            letter-spacing: 2vw;
            font-size: 45vw;
          }
        }

        @media (max-width: 480px) {
          #video-component #dj {
            padding-left: 30vw;
            font-size: 18vw;
          }
          #video-component #josepe {
            padding-left: 5vw;
            font-size: 40vw;
          }
        }

        /* —— Sección sobre mí —— */
        #video-component .sobre-mi-section {
          position: relative;
          z-index: 10;
          background: #ffffff;
          min-height: 100vh;
          width: 100%;
          color: #000000;
        }

        #video-component .sobre-mi-section * {
          color: inherit;
        }

        .about-hero {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
          position: relative;
          padding: 6rem 0;
        }

        .about-hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background:
            radial-gradient(circle at 20% 80%, rgba(255, 193, 7, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 193, 7, 0.05) 0%, transparent 50%);
          pointer-events: none;
        }

        .about-container.slide-in {
          animation: slideInFromLeft 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        .about-content > * {
          opacity: 1;
          transform: translateX(0);
          transition: all 0.6s ease;
        }

        .about-container.slide-in .about-content > *:nth-child(1) { animation: slideInContent 0.6s ease 0.2s forwards; }
        .about-container.slide-in .about-content > *:nth-child(2) { animation: slideInContent 0.6s ease 0.3s forwards; }
        .about-container.slide-in .about-content > *:nth-child(3) { animation: slideInContent 0.6s ease 0.4s forwards; }
        .about-container.slide-in .about-content > *:nth-child(4) { animation: slideInContent 0.6s ease 0.5s forwards; }
        .about-container.slide-in .about-content > *:nth-child(5) { animation: slideInContent 0.6s ease 0.6s forwards; }
        .about-container.slide-in .about-content > *:nth-child(6) { animation: slideInContent 0.6s ease 0.7s forwards; }
        .about-container.slide-in .about-content > *:nth-child(7) { animation: slideInContent 0.6s ease 0.8s forwards; }
        .about-container.slide-in .about-content > *:nth-child(8) { animation: slideInContent 0.6s ease 0.9s forwards; }

        @keyframes slideInFromLeft {
          from { opacity: 0; transform: translateX(-100%); }
          to   { opacity: 1; transform: translateX(0); }
        }

        @keyframes slideInContent {
          from { opacity: 0; transform: translateX(-30px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .stage-card {
          background: rgba(255, 255, 255, 0.95);
          border: 2px solid rgba(255, 193, 7, 0.2);
          transition: all 0.3s ease;
        }
        .stage-card:hover {
          transform: translateY(-5px);
          border-color: #ffc107;
          box-shadow: 0 10px 25px rgba(255, 193, 7, 0.2);
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.95);
          border: 2px solid rgba(255, 193, 7, 0.3);
          transition: all 0.3s ease;
        }
        .stat-card:hover {
          transform: translateY(-5px);
          border-color: #ffc107;
          box-shadow: 0 10px 25px rgba(255, 193, 7, 0.2);
        }

        .platform-stats .stat-card {
          background: rgba(255, 193, 7, 0.1);
          border: 1px solid rgba(255, 193, 7, 0.3);
        }
        .platform-stats .stat-card:hover {
          background: rgba(255, 193, 7, 0.2);
          transform: translateY(-3px);
        }

        .specialty-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 193, 7, 0.2);
          transition: all 0.3s ease;
        }
        .specialty-card:hover {
          background: rgba(255, 193, 7, 0.1);
          border-color: #ffc107;
          transform: translateY(-5px);
        }

        .about-content h3 {
          border-bottom: 2px solid rgba(255, 193, 7, 0.3);
          padding-bottom: 0.5rem;
          margin-bottom: 2rem;
        }
        .about-content ul li {
          padding: 0.5rem 0;
          border-left: 3px solid #ffc107;
          padding-left: 1rem;
          margin-bottom: 0.5rem;
          background: rgba(255, 193, 7, 0.05);
        }
        .about-content strong { color: #ffc107; font-weight: 600; }

        .btn-warning { background-color: #ffc107; border-color: #ffc107; color: #000; }
        .btn-warning:hover { background-color: #e0a800; border-color: #d39e00; color: #000; }
        .btn-outline-dark { border-color: #343a40; color: #343a40; }
        .btn-outline-dark:hover { background-color: #343a40; border-color: #343a40; color: #fff; }

        .text-warning { color: #ffc107 !important; }
        .display-6 { font-size: 2.5rem; font-weight: 300; line-height: 1.2; }
        .section { padding: 80px 0; }

        @media (max-width: 768px) {
          .about-content h2 { font-size: 2rem; }
          .about-content h3 { font-size: 1.5rem; }
          .stage-card { padding: 1rem; }
          .platform-stats .col-md-6 { margin-bottom: 1rem; }
          .display-6 { font-size: 2rem; }
          .specialty-card { margin-bottom: 30px; }
        }
      `}</style>
    </div>
  );
}
