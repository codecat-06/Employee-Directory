import Image from "next/image";
import { useState } from "react";

const heroImages = [
  { src: "/images/magazine/heroBanner.jpg", alt: "WS Magazine cover" },
  { src: "/images/magazine/articlemain.jpg", alt: "WS Magazine featured story" },
  { src: "/images/magazine/midbanner.jpg", alt: "WS Magazine editorial feature" },
];

export default function Dummy() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = heroImages[activeIndex];

  function showNext() {
    setActiveIndex((index) => (index + 1) % heroImages.length);
  }

  function showPrevious() {
    setActiveIndex(
      (index) => (index - 1 + heroImages.length) % heroImages.length
    );
  }
  
  return (
    <div>

      <section className="relative">

        {/* Hero Image */}
        <div className="relative h-80 w-full sm:h-[380px] md:h-[480px] lg:h-[738px]">

          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            priority={activeIndex === 0}
            fill
            className="object-cover"
            sizes="100vw"
          />

          {heroImages.length > 1 && (
            <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between md:inset-x-8">

              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous hero image"
                className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-2xl text-secondarytext shadow-sm hover:bg-white"
              >
                <span aria-hidden="true">‹</span>
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next hero image"
                className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-2xl text-secondarytext shadow-sm hover:bg-white"
              >
                <span aria-hidden="true">›</span>
              </button>

            </div>
          )}

        </div>

        {/* Title and Author */}

        <div className="container-fluid py-5 text-center">

          <h1 className="mt-2 font-playfair text-[18px] leading-[1.2] text-[#333] sm:text-[23px] md:text-[27px] lg:text-[32px]">
            WS House Tips: Creating A Lighting Scheme For Your Space
          </h1>

          {/* Author */}

          <p className="mt-3 text-[12px] text-secondarytext sm:text-font14 font-redhatRegular tracking-wide">
            By Gauri Khan
          </p>
        </div>
      </section>
    </div>
  );
}