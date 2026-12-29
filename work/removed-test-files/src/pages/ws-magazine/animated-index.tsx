import { NextPageWithLayout } from '@/types/NextPageWithLayout';
import React, { useEffect, useRef, useState, type ReactElement } from "react";
import MagazineLayout from '@/layout/components/layouts/MagazineLayout';
import CraftsmanshipStories from '@/components/wsMagazine/CraftsmanshipStories';
import MagazineStories from '@/components/wsMagazine/MagazineStories';
import MagazineHero from "@/components/wsMagazine/MagazineHero";
import MagazineArticleSection from '@/components/wsMagazine/MagazineArticleSection';
import BestReads from '@/components/wsMagazine/BestReads';
import LivingStories from '@/components/wsMagazine/LivingStories';
import VideoMagazine from '@/components/wsMagazine/VideoMagazine';
import DesignerRecommendations from '@/components/wsMagazine/DesignerRecommendations';

const captions = [
  {
    start: 0,
    title: "A place to settle",
    text: "Warm timber frames the pale upholstery.",
  },
  {
    start: 2,
    title: "Through the arch",
    text: "One sitting room opens into another.",
  },
  {
    start: 5,
    title: "A quieter rhythm",
    text: "Three round wall pieces balance the straight lines of the timber bed.",
  },
  {
    start: 7,
    title: "Room at the table",
    text: "Daylight picks out the woven chair backs around the dining table.",
  },
];

function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [captionIndex, setCaptionIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    let frameRequest = 0;

    const updateVideo = () => {
      frameRequest = 0;
      if (!Number.isFinite(video.duration) || video.seeking) return;

      const bounds = section.getBoundingClientRect();
      const scrollDistance = bounds.height - video.clientHeight;
      if (scrollDistance <= 0) return;

      const progress = Math.min(1, Math.max(0, -bounds.top / scrollDistance));
      const targetTime = progress * Math.max(0, video.duration - 0.01);

      if (Math.abs(video.currentTime - targetTime) > 0.01) {
        video.currentTime = targetTime;
      }
    };

    const scheduleUpdate = () => {
      if (!frameRequest) {
        frameRequest = window.requestAnimationFrame(updateVideo);
      }
    };

    const handleSeeked = () => {
      let index = 0;
      while (
        index + 1 < captions.length &&
        video.currentTime >= captions[index + 1].start
      ) {
        index++;
      }
      setCaptionIndex(index);
      scheduleUpdate();
    };

    video.addEventListener("loadedmetadata", scheduleUpdate);
    video.addEventListener("seeked", handleSeeked);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.cancelAnimationFrame(frameRequest);
      video.removeEventListener("loadedmetadata", scheduleUpdate);
      video.removeEventListener("seeked", handleSeeked);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  const caption = captions[captionIndex];

  return (
    <section
  ref={sectionRef}
  aria-label="Veda Collection"
  className="relative h-[1500vh]"
>
  <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-black">
        <video
  ref={videoRef}
  src="/ws-magazine/veda-collection.mp4"
  preload="auto"
  muted
  playsInline
  aria-hidden="true"
  className="block h-full w-full object-cover"
/>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-8 pt-20 text-white lg:px-16 lg:pb-12">
          <p className="font-redhatMedium text-font12 uppercase tracking-widest">
            WS Magazine
          </p>
          <h2 className="mt-2 font-playfair text-3xl lg:text-5xl">
            {caption.title}
          </h2>
          <p className="mt-3 max-w-md font-redhatRegular text-font14">
            {caption.text}
          </p>
        </div>
      </div>
    </section>
  );
}

const WsMagazine: NextPageWithLayout = () => {
    return (
        <>
           <MagazineHero />
            <CraftsmanshipStories/>
            <MagazineStories/>
            <MagazineArticleSection/>
            <BestReads/>
            <LivingStories/>
            <VideoMagazine/>
            <DesignerRecommendations/>
        </>
    )
}
WsMagazine.getLayout = function getLayout(page: ReactElement) {
  return (
    <>
      <ScrollVideoHero />
      <MagazineLayout>{page}</MagazineLayout>
    </>
  );
};

export default WsMagazine

