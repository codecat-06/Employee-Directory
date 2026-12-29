import type { NextPageWithLayout } from "@/types/NextPageWithLayout";
import React, { useEffect, useRef, useState, type ReactElement } from "react";
import MagazineLayout from "@/layout/components/layouts/MagazineLayout";
import CraftsmanshipStories from "@/components/wsMagazine/CraftsmanshipStories";
import MagazineStories from "@/components/wsMagazine/MagazineStories";
import MagazineArticleSection from "@/components/wsMagazine/MagazineArticleSection";
import BestReads from "@/components/wsMagazine/BestReads";
import LivingStories from "@/components/wsMagazine/LivingStories";
import VideoMagazine from "@/components/wsMagazine/VideoMagazine";
import DesignerRecommendations from "@/components/wsMagazine/DesignerRecommendations";

const HERO_VIDEO = "/videos/magazine/veda-collection-v2.mp4";

const heroCaptions = [
  {
    start: 0,
    title: "A place to settle",
    text: "Warm timber frames the pale upholstery. The low table draws the chairs and sofa into conversation.",
  },
  {
    start: 2,
    title: "Through the arch",
    text: "One sitting room opens into another. A patterned rug gives the second arrangement its own centre.",
  },
  {
    start: 5,
    title: "A quieter rhythm",
    text: "In the bedroom, three round wall pieces balance the straight lines of the timber bed.",
  },
  {
    start: 7,
    title: "Room at the table",
    text: "Daylight picks out the woven chair backs. The Veda Collection comes together around the dining table.",
  },
];

const lastCaptionIndex = heroCaptions.length - 1;

function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [captionIndex, setCaptionIndex] = useState(lastCaptionIndex);
  const [frameReady, setFrameReady] = useState(false);
  const caption = heroCaptions[captionIndex];

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;

    if (!section || !video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animationFrame = 0;

    function updateHero() {
      animationFrame = 0;

      if (!section || !video) return;
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      if (video.seeking) return;

      const bounds = section.getBoundingClientRect();
      const scrollRange = bounds.height - video.clientHeight;

      // Seek inside the final frame of the 24 fps clip.
      const lastFrame = Math.max(0, video.duration - 1 / 48);
      let targetTime = lastFrame;

      // Before the hero pins, show the dining-room frame as the poster.
      // Once pinned, the scroll position controls the video timeline.
      if (!reducedMotion.matches && bounds.top < 0 && scrollRange > 0) {
        const progress = Math.min(1, -bounds.top / scrollRange);
        targetTime = progress * lastFrame;
      }

      if (Math.abs(video.currentTime - targetTime) > 1 / 48) {
        video.currentTime = targetTime;
        return;
      }

      showDecodedFrame();
    }

    function showDecodedFrame() {
      if (!video || video.seeking || video.readyState < 2) return;

      // Read the displayed video time so captions follow the scene
      // even when the reader scrolls faster than the video can seek.
      let index = 0;

      for (let i = 1; i < heroCaptions.length; i++) {
        if (video.currentTime < heroCaptions[i].start) break;
        index = i;
      }

      setCaptionIndex(index);
      setFrameReady(true);
    }

    function scheduleUpdate() {
      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(updateHero);
      }
    }

    function handleSeeked() {
      showDecodedFrame();
      scheduleUpdate();
    }

    video.addEventListener("loadedmetadata", scheduleUpdate);
    video.addEventListener("loadeddata", scheduleUpdate);
    video.addEventListener("seeked", handleSeeked);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    reducedMotion.addEventListener("change", scheduleUpdate);

    scheduleUpdate();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      video.removeEventListener("loadedmetadata", scheduleUpdate);
      video.removeEventListener("loadeddata", scheduleUpdate);
      video.removeEventListener("seeked", handleSeeked);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      reducedMotion.removeEventListener("change", scheduleUpdate);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Veda Collection"
      className="relative h-[220vh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 h-[70svh] overflow-hidden bg-[#392d26] lg:h-[85svh] motion-reduce:static">
        <video
          ref={videoRef}
          src={HERO_VIDEO}
          preload="auto"
          muted
          playsInline
          aria-hidden="true"
          className={`h-full w-full object-cover ${
            frameReady ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
        />

        <div className="container-fluid absolute inset-x-0 bottom-0 mx-auto px-5 pb-8 sm:px-8 lg:px-0 lg:pb-12">
          <div className="max-w-[470px] text-white">
            <p className="font-redhatMedium text-font12 uppercase tracking-[0.16em]">
              Veda Collection
            </p>

            <h2 className="mt-2 font-playfair text-[30px] leading-tight sm:text-[40px]">
              {caption.title}
            </h2>

            <p className="mt-3 max-w-[42ch] font-redhatRegular text-font14 leading-6">
              {caption.text}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const HeroPreview: NextPageWithLayout = () => (
  <>
    <ScrollVideoHero />
    <CraftsmanshipStories />
    <MagazineStories />
    <MagazineArticleSection />
    <BestReads />
    <LivingStories />
    <VideoMagazine />
    <DesignerRecommendations />
  </>
);

HeroPreview.getLayout = (page: ReactElement) => (
  <MagazineLayout>{page}</MagazineLayout>
);

export default HeroPreview;