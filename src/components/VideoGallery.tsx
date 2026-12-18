import React, { useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Sparkles, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TypewriterText } from './TypewriterText';

interface VideoItem {
  id: string;
  title: string;
  subtitle: string;
  videoUrl: string;
  poster: string;
  categorySlug: string;
  cta: string;
}

const BOUTIQUE_REELS: VideoItem[] = [
  {
    id: 'reel-1',
    title: 'Teddy Bear Unboxing Magic',
    subtitle: 'Wrapped with satin pink ribbons and love',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-teddy-bear-41662-large.mp4',
    poster: '/src/assets/images/catalog/ted_01_strawberry_gingham.webp',
    categorySlug: 'teddy-bears',
    cta: 'Shop Teddy Bears',
  },
  {
    id: 'reel-2',
    title: 'Blush Couture & Satin Gowns',
    subtitle: 'Elegant evening dresses for milestone moments',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-walking-on-a-runway-41829-large.mp4',
    poster: '/src/assets/images/catalog/fas_01_tulle_party_gown.webp',
    categorySlug: 'fashion',
    cta: 'Shop Fashion',
  },
  {
    id: 'reel-3',
    title: 'Rose-Gold Watch Sparkle',
    subtitle: 'Timepieces designed to shine on your wrist',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-wearing-a-gold-watch-on-her-wrist-42283-large.mp4',
    poster: '/src/assets/images/catalog/wat_01_rosegold_mesh_blush.webp',
    categorySlug: 'watches',
    cta: 'Shop Watches',
  },
  {
    id: 'reel-4',
    title: 'Vanity Glow & Skincare Rituals',
    subtitle: 'Dewy lip tints, rose-quartz and peptide care',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-cosmetic-products-on-a-pink-background-43187-large.mp4',
    poster: '/src/assets/images/catalog/bea_01_lip_gloss_trio.webp',
    categorySlug: 'beauty',
    cta: 'Shop Beauty',
  },
];

export const VideoGallery: React.FC = () => {
  const { navigate } = useStore();
  const [playingId, setPlayingId] = useState<string | null>('reel-1');
  const [mutedStates, setMutedStates] = useState<Record<string, boolean>>({
    'reel-1': true,
    'reel-2': true,
    'reel-3': true,
    'reel-4': true,
  });

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const togglePlay = (id: string) => {
    const video = videoRefs.current[id];
    if (!video) return;
    if (playingId === id) {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
        setPlayingId(null);
      }
    } else {
      // pause all others
      Object.keys(videoRefs.current).forEach((vId) => {
        const v = videoRefs.current[vId];
        if (v && vId !== id) v.pause();
      });
      video.play().catch(() => {});
      setPlayingId(id);
    }
  };

  const toggleMute = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRefs.current[id];
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setMutedStates((prev) => ({ ...prev, [id]: nextMuted }));
  };

  return (
    <section className="bg-gradient-to-b from-white via-[#FFF8FB] to-[#FDEBF2] py-12 sm:py-16 border-y border-[#F4DCE5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#AD3863]">
            <Sparkles className="w-4 h-4 text-[#D62872] shrink-0" />
            <TypewriterText as="span" text="Cinematic Boutique Experience" speed={48} />
          </div>
          <TypewriterText
            as="h2"
            block
            text="HER CHOICE Video Gallery ♡"
            delay={0.22}
            speed={36}
            className="font-serif text-3xl sm:text-4xl font-bold text-[#3D1C2A]"
          />
          <TypewriterText
            as="p"
            block
            text="Explore our curated reels showcasing unboxings, satin gowns, rose-gold timepieces and glowing vanity essentials."
            delay={0.62}
            speed={58}
            className="text-xs sm:text-sm text-[#6E4455]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BOUTIQUE_REELS.map((reel) => {
            const isMuted = mutedStates[reel.id] ?? true;
            return (
              <div
                key={reel.id}
                className="group relative rounded-3xl overflow-hidden bg-white border border-[#F2C9DA] shadow-lg flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
              >
                {/* Video container */}
                <div 
                  className="relative aspect-[9/16] w-full bg-black cursor-pointer overflow-hidden"
                  onClick={() => togglePlay(reel.id)}
                >
                  <video
                    ref={(el) => { videoRefs.current[reel.id] = el; }}
                    src={reel.videoUrl}
                    poster={reel.poster}
                    muted={isMuted}
                    loop
                    playsInline
                    autoPlay
                    className="w-full h-full object-cover"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                  {/* Top controls: Mute button */}
                  <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => toggleMute(reel.id, e)}
                      aria-label="Toggle mute"
                      className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center border border-white/20 hover:bg-black/60 transition-colors"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Center Play/Pause indicator */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center border border-white/40 shadow-xl">
                      {playingId === reel.id ? (
                        <Pause className="w-6 h-6 fill-current" />
                      ) : (
                        <Play className="w-6 h-6 fill-current translate-x-0.5" />
                      )}
                    </div>
                  </div>

                  {/* Bottom Text & CTA inside video card */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 z-20 text-white space-y-2 pointer-events-auto">
                    <div>
                      <TypewriterText
                        as="h3"
                        block
                        text={reel.title}
                        duration={0.5}
                        cursorVariant="gold"
                        className="font-serif text-lg font-bold leading-tight drop-shadow-sm"
                      />
                      <p className="text-xs text-white/80 line-clamp-1 mt-0.5">
                        {reel.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate({ name: 'category', category: reel.categorySlug as any });
                      }}
                      className="w-full bg-[#D62872] hover:bg-[#B81E60] text-white text-xs font-semibold py-2.5 px-4 rounded-xl inline-flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                      <span>{reel.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
