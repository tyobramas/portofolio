import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../../types';

interface HeroPolaroidStackProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

/**
 * HeroPolaroidStack
 * Physical studio desk counterweight on the left flank of the Hero:
 * - 3 thick matte Polaroid prints of real shipped projects taped with translucent emerald washi tape
 * - Smooth spring fan-out on hover (inspired by tactile studio desk interactions, zero AI slop)
 * - Click a back Polaroid to bring it to the front; click the front Polaroid to inspect the full case study
 */
export default function HeroPolaroidStack({
  projects,
  onSelectProject,
}: HeroPolaroidStackProps) {
  const [frontIdx, setFrontIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  // Pick 3 real standout projects with screenshots (100% data-driven, zero hardcoding)
  const featured = useMemo(() => {
    const withImage = projects.filter((p) => Boolean(p.image));
    // Prefer flagship projects if present (DBram, CoreERP, Cakrapala/Lunad), fallback to first 3
    const preferredIds = ['proj-dbram', 'proj-016', 'proj-012'];
    const picked: Project[] = [];
    for (const id of preferredIds) {
      const found = withImage.find((p) => p.id === id);
      if (found) picked.push(found);
    }
    for (const p of withImage) {
      if (picked.length >= 3) break;
      if (!picked.some((x) => x.id === p.id)) picked.push(p);
    }
    return picked.slice(0, 3);
  }, [projects]);

  if (featured.length === 0) return null;

  const total = featured.length;

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="hidden xl:block absolute left-[4.5%] xl:left-[6%] 2xl:left-[9%] top-[23%] z-20 select-none"
      aria-label="Featured shipped work Polaroid stack"
    >
      <div className="relative w-[196px] h-[238px]">
        {/* Translucent Textured Emerald Washi Tape Holding the Stack to the Ivory Studio Surface */}
        <div
          className="pointer-events-none absolute -top-[11px] left-1/2 -translate-x-1/2 z-40 w-[68px] h-[22px] -rotate-[4deg] transition-transform duration-300"
          style={{
            transform: hovered
              ? 'translateX(-50%) rotate(-2deg) translateY(-2px)'
              : 'translateX(-50%) rotate(-4deg)',
            background:
              'linear-gradient(105deg, rgba(6,95,70,0.22) 0%, rgba(16,120,88,0.32) 48%, rgba(6,95,70,0.20) 100%)',
            boxShadow: '0 2px 6px rgba(20,20,19,0.12), inset 0 1px 0 rgba(255,255,255,0.35)',
            clipPath:
              'polygon(2% 0%, 98% 2%, 100% 24%, 97% 48%, 100% 76%, 98% 100%, 2% 98%, 0% 74%, 3% 46%, 0% 20%)',
            backdropFilter: 'blur(1px)',
          }}
          aria-hidden="true"
        />

        {/* 3 Layered Thick Matte Polaroid Prints */}
        {featured.map((proj, idx) => {
          const offset = (idx - frontIdx + total) % total;
          const isFront = offset === 0;
          const shortTitle = proj.title.split('—')[0].trim();

          // Resting organic studio desk stack vs smooth tactile fan-out on hover
          let tx = 0;
          let ty = 0;
          let rot = -2.8;
          let scale = 1;

          if (offset === 0) {
            tx = hovered ? 0 : 0;
            ty = hovered ? -4 : 0;
            rot = hovered ? -1.2 : -2.8;
            scale = hovered ? 1.02 : 1;
          } else if (offset === 1) {
            tx = hovered ? 42 : 10;
            ty = hovered ? 18 : 7;
            rot = hovered ? 11.5 : 4.2;
            scale = hovered ? 0.96 : 0.97;
          } else {
            tx = hovered ? -34 : -9;
            ty = hovered ? 24 : 13;
            rot = hovered ? -13.5 : -7.8;
            scale = hovered ? 0.94 : 0.95;
          }

          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                if (isFront) {
                  onSelectProject(proj);
                } else {
                  setFrontIdx(idx);
                }
              }}
              style={{
                zIndex: 30 - offset * 5,
                transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease',
                cursor: isFront ? 'zoom-in' : 'pointer',
              }}
              title={
                isFront
                  ? `Inspect ${shortTitle}`
                  : `Bring ${shortTitle} to front`
              }
              className={`group absolute inset-0 w-[196px] text-left rounded-[6px] border border-[#DDD5C5] bg-gradient-to-br from-[#FFFFFF] via-[#FDFBF7] to-[#F3EDE1] p-2.5 pb-4 ring-1 ring-inset ring-white/95 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] ${
                isFront
                  ? 'shadow-[0_1px_0_#EAE3D4,0_2.5px_0_#D1C8B6,0_24px_42px_-16px_rgba(20,20,19,0.28),0_4px_10px_rgba(20,20,19,0.08)]'
                  : 'shadow-[0_1px_0_#EAE3D4,0_14px_26px_-14px_rgba(20,20,19,0.24)] hover:border-[#065F46]/40'
              }`}
            >
              {/* Glossy Photo Film Window */}
              <div className="relative w-full aspect-[4/3] rounded-[3px] border border-[#E2DACB] bg-[#161A18] overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.3)]">
                {proj.image && (
                  <img
                    src={proj.image}
                    alt={proj.title}
                    width={176}
                    height={132}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                )}
                {/* Subtle Analog Film Gloss Sheen */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(130deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 42%, rgba(255,255,255,0.08) 100%)',
                  }}
                  aria-hidden="true"
                />
              </div>

              {/* Authentic Thick Polaroid Bottom Paper Margin */}
              <div className="mt-3 px-0.5 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-brand text-[14.5px] font-semibold text-[#161614] leading-tight truncate group-hover:text-[#065F46] transition-colors">
                    {shortTitle}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#7D786E] truncate mt-0.5">
                    {proj.metrics?.[0]?.value || proj.category}
                  </p>
                </div>

                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5DEC9] bg-[#FAF8F4] text-[#065F46] group-hover:bg-[#065F46] group-hover:text-[#FAF8F4] transition-colors">
                  <ArrowUpRight size={11} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle Grounded Caption Below Polaroid Stack */}
      <div className="mt-4 flex items-center justify-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#8A857A]">
        <span>Shipped · 0{frontIdx + 1}/0{total}</span>
      </div>
    </aside>
  );
}
