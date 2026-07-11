"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

type Slide = { src: string; bg: string; panel: string; label: string }

const IMAGES: Slide[] = [
  { src: "/hero/jacket.png", bg: "#F4845F", panel: "#F79B7F", label: "Denim Jackets" },
  { src: "/hero/hoodie.png", bg: "#6BBF7A", panel: "#85CC92", label: "Retro Hoodies" },
  { src: "/hero/shirt.png", bg: "#E882B4", panel: "#ED9DC4", label: "Graphic Tees" },
  { src: "/hero/pants.png", bg: "#6EB5FF", panel: "#8DC4FF", label: "Cargo Pants" },
]

const GRAIN =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='0.08'/></svg>`,
  )

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640)
    onResize()
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  useEffect(() => {
    IMAGES.forEach((img) => {
      const preload = new window.Image()
      preload.src = img.src
    })
  }, [])

  const navigate = useCallback(
    (dir: "next" | "prev") => {
      if (isAnimating) return
      setIsAnimating(true)
      setActiveIndex((prev) => (dir === "next" ? (prev + 1) % 4 : (prev + 3) % 4))
      window.setTimeout(() => setIsAnimating(false), 650)
    },
    [isAnimating],
  )

  const roles = useMemo(
    () => ({
      center: activeIndex,
      left: (activeIndex + 3) % 4,
      right: (activeIndex + 1) % 4,
      back: (activeIndex + 2) % 4,
    }),
    [activeIndex],
  )

  const transition =
    "transform 650ms cubic-bezier(0.4,0,0.2,1), filter 650ms cubic-bezier(0.4,0,0.2,1), opacity 650ms cubic-bezier(0.4,0,0.2,1), left 650ms cubic-bezier(0.4,0,0.2,1)"

  function itemStyle(index: number): React.CSSProperties {
    const base: React.CSSProperties = {
      position: "absolute",
      aspectRatio: "0.6 / 1",
      transition,
      willChange: "transform, filter, opacity",
    }
    if (index === roles.center) {
      return {
        ...base,
        left: "50%",
        bottom: isMobile ? "22%" : 0,
        height: isMobile ? "60%" : "92%",
        transform: `translateX(-50%) scale(${isMobile ? 1.25 : 1.68})`,
        filter: "blur(0px)",
        opacity: 1,
        zIndex: 20,
      }
    }
    if (index === roles.left) {
      return {
        ...base,
        left: isMobile ? "20%" : "30%",
        bottom: isMobile ? "32%" : "12%",
        height: isMobile ? "16%" : "28%",
        transform: "translateX(-50%) scale(1)",
        filter: "blur(2px)",
        opacity: 0.85,
        zIndex: 10,
      }
    }
    if (index === roles.right) {
      return {
        ...base,
        left: isMobile ? "80%" : "70%",
        bottom: isMobile ? "32%" : "12%",
        height: isMobile ? "16%" : "28%",
        transform: "translateX(-50%) scale(1)",
        filter: "blur(2px)",
        opacity: 0.85,
        zIndex: 10,
      }
    }
    return {
      ...base,
      left: "50%",
      bottom: isMobile ? "32%" : "12%",
      height: isMobile ? "13%" : "22%",
      transform: "translateX(-50%) scale(1)",
      filter: "blur(4px)",
      opacity: 1,
      zIndex: 5,
    }
  }

  return (
    <div
      className="relative w-full overflow-hidden font-sans"
      style={{
        backgroundColor: IMAGES[activeIndex].bg,
        transition: "background-color 650ms cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <div className="relative w-full" style={{ height: "100vh", overflow: "hidden" }}>
        {/* Grain overlay */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 50,
            backgroundImage: `url("${GRAIN}")`,
            backgroundSize: "200px 200px",
            backgroundRepeat: "repeat",
            opacity: 0.4,
          }}
        />

        {/* Giant ghost text */}
        <div
          aria-hidden
          className="absolute inset-x-0 flex items-center justify-center pointer-events-none select-none"
          style={{ zIndex: 2, top: "18%" }}
        >
          <span
            className="font-display text-primary-foreground uppercase"
            style={{
              fontSize: "clamp(90px, 28vw, 380px)",
              fontWeight: 900,
              color: "#ffffff",
              opacity: 1,
              lineHeight: 1,
              letterSpacing: "-0.02em",
              whiteSpace: "nowrap",
            }}
          >
            3D SHAPE
          </span>
        </div>

        {/* Brand label */}
        <div
          className="absolute top-6 left-4 sm:left-8"
          style={{
            zIndex: 60,
            color: "#ffffff",
            opacity: 0.9,
            letterSpacing: "0.18em",
          }}
        >
          <span className="text-xs font-semibold uppercase">BRO — THRIFT</span>
        </div>

        {/* Carousel */}
        <div className="absolute inset-0" style={{ zIndex: 3 }}>
          {IMAGES.map((img, index) => (
            <div key={img.src} style={itemStyle(index)}>
              <img
                src={img.src || "/placeholder.svg"}
                alt={img.label}
                draggable={false}
                crossOrigin="anonymous"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  objectPosition: "bottom center",
                }}
              />
            </div>
          ))}
        </div>

        {/* Bottom-left text + nav */}
        <div className="absolute bottom-6 left-4 sm:bottom-20 sm:left-24" style={{ zIndex: 60, maxWidth: 320 }}>
          <p
            className="mb-2 sm:mb-3 text-base sm:text-[22px] font-bold uppercase tracking-widest"
            style={{ color: "#ffffff", opacity: 0.95, letterSpacing: "0.02em" }}
          >
            {IMAGES[activeIndex].label}
          </p>
          <p
            className="hidden sm:block text-xs sm:text-sm mb-4 sm:mb-5"
            style={{ color: "#ffffff", opacity: 0.85, lineHeight: 1.6 }}
          >
            Hand-picked vintage and secondhand fits, cleaned and ready to ship. One-of-one pieces, honest prices. Tap a
            piece below to shop the drop and buy straight through WhatsApp.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous item"
              onClick={() => navigate("prev")}
              className="grid place-items-center w-12 h-12 sm:w-16 sm:h-16 rounded-full transition-transform hover:scale-105"
              style={{ backgroundColor: "transparent", border: "2px solid rgba(255,255,255,0.9)", color: "#ffffff" }}
            >
              <ArrowLeft size={26} strokeWidth={2.25} />
            </button>
            <button
              type="button"
              aria-label="Next item"
              onClick={() => navigate("next")}
              className="grid place-items-center w-12 h-12 sm:w-16 sm:h-16 rounded-full transition-transform hover:scale-105"
              style={{ backgroundColor: "transparent", border: "2px solid rgba(255,255,255,0.9)", color: "#ffffff" }}
            >
              <ArrowRight size={26} strokeWidth={2.25} />
            </button>
          </div>
        </div>

        {/* Bottom-right link */}
        <div className="absolute bottom-6 right-4 sm:bottom-20 sm:right-10" style={{ zIndex: 60 }}>
          <a
            href="#shop"
            className="flex items-center gap-2 font-display uppercase transition-opacity hover:opacity-100"
            style={{
              fontSize: "clamp(20px, 4vw, 56px)",
              fontWeight: 400,
              color: "#ffffff",
              opacity: 0.95,
              letterSpacing: "-0.02em",
              lineHeight: 1,
              textDecoration: "none",
            }}
          >
            SHOP IT
            <ArrowRight className="w-5 h-5 sm:w-8 sm:h-8" strokeWidth={2.25} />
          </a>
        </div>
      </div>
    </div>
  )
}
