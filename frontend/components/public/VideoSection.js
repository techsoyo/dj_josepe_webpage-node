"use client";

/*
 * VideoSection: mismo layout/estilos que tu versión,
 * pero GSAP/ScrollTrigger se cargan SOLO en cliente (useEffect)
 * para evitar SSR errors.
 */

import { useEffect, useRef } from "react";
import { Montserrat } from "next/font/google";

const montserrat = Montserrat({ subsets: ["latin"], weight: ["400"] });
const montserratBold = Montserrat({ subsets: ["latin"], weight: ["700"] });

export default function VideoSection() {
  const videoRef = useRef(null);
  const djRef = useRef(null);
  const josepeRef = useRef(null);
  const triggerRef = useRef(null);
  const textContainerRef = useRef(null);
  const aboutSectionRef = useRef(null);

  useEffect(() => {
    let ctx; // gsap.context para limpiar fácil
    let isMounted = true;

    (async () => {
      // Import dinámico SOLO en cliente
      const gsapMod = await import("gsap");
      const stMod = await import("gsap/dist/ScrollTrigger");
      const gsap = gsapMod.gsap || gsapMod.default || gsapMod;
      const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
      gsap.registerPlugin(ScrollTrigger);

      if (!isMounted) return;

      // Encapsulamos animaciones en el nodo raíz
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

        // Usar 'y' (transform) es más fiable que 'translateY'
        tl.to(
          textContainerRef.current,
          { y: -window.innerHeight },
          0
        );

        // Animación para la sección "sobre mi"
        gsap.fromTo(
          aboutSectionRef.current,
          {
            opacity: 0,
            y: 100,
          },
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
            },
          }
        );
      }, triggerRef);
    })();

    return () => {
      isMounted = false;
      ctx?.revert(); // limpia ScrollTriggers/animations
    };
  }, []);

  return (
    <div id="video-component">
      <div ref={triggerRef} className="video-section">
        <video
          ref={videoRef}
          src="/video-dj.mp4"
          loop
          autoPlay
          muted
          playsInline
        />
        <div ref={textContainerRef} className="video-copy">
          <h5 id="dj" ref={djRef} className={montserrat.className}>
            DJ
          </h5>
          <h5 id="josepe" ref={josepeRef} className={montserratBold.className}>
            JOSEPE
          </h5>
        </div>
      </div>

      {/* Sección "Sobre Mi" */}
      <section ref={aboutSectionRef} className="about-section">
        <div className="about-container">
          <h2 className="about-title">Sobre Mi</h2>
          <div className="about-content">
            <div className="about-text">
              <p>
                Soy DJ Josepe, un apasionado de la música electrónica con más de 10 años
                de experiencia en la escena. Mi carrera comenzó en pequeñas fiestas locales
                y ha evolucionado hasta presentaciones en los mejores clubs y festivales
                de la región.
              </p>
              <p>
                Mi estilo se caracteriza por mezclas únicas que combinan diferentes géneros
                electrónicos, creando experiencias inolvidables para el público. Cada set
                es una historia musical que cuento a través de los beats y melodías.
              </p>
              <p>
                Mi compromiso es siempre entregar la mejor experiencia sonora, adaptándome
                al público y al ambiente de cada evento. Creo que la música electrónica
                tiene el poder de conectar personas y crear momentos mágicos.
              </p>
            </div>
            <div className="about-image">
              <div className="image-placeholder">
                <span>📸</span>
                <p>Foto del DJ</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <style jsx>{`
        /* Contenedor principal de la sección de video 
        overflow: hidden → Si lo quitas: el contenido que se desborde será visible (puede romper el layout)
        position: relative → Si lo cambias: los elementos position: absolute dentro se posicionarán respecto a otro contenedor
        height: 200vh → Si lo reduces: la animación de scroll será más corta; si lo aumentas, será más larga */
        #video-component .video-section {
          overflow: hidden;
          position: relative;
          width: 100%;
          height: 200vh;
        }

        /* Video de fondo fijo 
        position: fixed → Si lo cambias a absolute: el video se moverá con el scroll en lugar de quedarse fijo
        object-fit: cover → Si lo cambias a contain: el video podría mostrar barras negras; fill lo deformaría
        z-index: 1 → Si lo subes: el video tapará el texto; si lo bajas, el texto podría no verse*/
        #video-component .video-section video {
          width: 100%;
          height: 100vh;
          object-fit: cover;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1;
        }

        /* Estilos base para los títulos h5 */
        #video-component h5 {
          color: #ffffff;
          letter-spacing: 1vw;
          margin: 0;
          transform-origin: center;
        }

        /* Estilos comentados - versión anterior
        #video-component #dj {
          transform: scaleY(5.1);
          padding: 0 0 5vh 75vw;
        }

        #video-component #josepe {
          transform: scaleX(1.2) scaleY(1.45);
          padding: 0 0 5vh 16vw;
        } */

        /* Contenedor del texto superpuesto 
        position: fixed → Si lo cambias: el texto se moverá con el scroll en lugar de mantenerse fijo
        mix-blend-mode: multiply → Si lo quitas: perderás el efecto de mezcla con el video de fondo
        background-color: rgb(2, 2, 2) → Si lo cambias: alterará el efecto visual de superposición
        z-index: 2 → Si lo bajas: el texto quedará detrás del video
        */  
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
          z-index: 2;
        }

        /* Texto "DJ" - más pequeño y posicionado a la derecha */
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

        /* Texto "JOSEPE" - más grande y posicionado a la izquierda */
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

        /* Ajustes responsivos para tablets */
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

        /* Ajustes responsivos para móviles */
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

        /* Estilos para la sección "Sobre Mi" */
        #video-component .about-section {
          min-height: 100vh;
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
        }

        #video-component .about-container {
          max-width: 1200px;
          width: 100%;
          text-align: center;
        }

        #video-component .about-title {
          font-size: 3.5rem;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 3rem;
          text-transform: uppercase;
          letter-spacing: 0.2rem;
          position: relative;
        }

        #video-component .about-title::after {
          content: '';
          position: absolute;
          bottom: -10px;
          left: 50%;
          transform: translateX(-50%);
          width: 80px;
          height: 4px;
          background: linear-gradient(90deg, #ff6b35, #f7931e);
          border-radius: 2px;
        }

        #video-component .about-content {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 4rem;
          align-items: center;
          margin-top: 2rem;
        }

        #video-component .about-text {
          text-align: left;
        }

        #video-component .about-text p {
          font-size: 1.2rem;
          line-height: 1.8;
          color: #e0e0e0;
          margin-bottom: 1.5rem;
          font-family: ${montserrat.className};
        }

        #video-component .about-text p:first-child {
          font-size: 1.4rem;
          font-weight: 600;
          color: #ffffff;
        }

        #video-component .about-image {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        #video-component .image-placeholder {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #333 0%, #555 100%);
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 4px solid #ff6b35;
          box-shadow: 0 10px 30px rgba(255, 107, 53, 0.3);
        }

        #video-component .image-placeholder span {
          font-size: 4rem;
          margin-bottom: 0.5rem;
        }

        #video-component .image-placeholder p {
          color: #ffffff;
          font-size: 1.1rem;
          font-weight: 600;
          margin: 0;
        }

        /* Responsive para tablets */
        @media (max-width: 768px) {
          #video-component .about-content {
            grid-template-columns: 1fr;
            gap: 2rem;
          }

          #video-component .about-text {
            text-align: center;
          }

          #video-component .about-title {
            font-size: 2.5rem;
          }

          #video-component .image-placeholder {
            width: 250px;
            height: 250px;
          }
        }

        /* Responsive para móviles */
        @media (max-width: 480px) {
          #video-component .about-section {
            padding: 2rem 1rem;
          }

          #video-component .about-title {
            font-size: 2rem;
            margin-bottom: 2rem;
          }

          #video-component .about-text p {
            font-size: 1rem;
          }

          #video-component .image-placeholder {
            width: 200px;
            height: 200px;
          }

          #video-component .image-placeholder span {
            font-size: 3rem;
          }
        }
      `}</style>
    </div>
  );
}
