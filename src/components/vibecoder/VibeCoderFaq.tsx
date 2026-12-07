import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Reveal from '../Reveal';

const FAQ_ITEMS = [
  {
    q: 'How can we work together — fixed project or monthly retainer?',
    a: 'Both work well depending on your stage. For defined MVPs, internal dashboards, Flutter apps, or AI workflows, I usually work on a fixed milestone scope. For growing teams that need ongoing feature delivery and architecture help, a monthly remote retainer is the simplest fit.',
  },
  {
    q: 'Can you work with teams in the US, Europe, or Singapore timezones?',
    a: 'Yes. I am based in Jakarta (UTC+7) and regularly work with distributed teams across APAC, Europe, and North America. I work async-first with clear updates and short weekly demos, plus flexible daily overlap hours for standups or reviews.',
  },
  {
    q: 'Who owns the source code and intellectual property?',
    a: 'You own 100% of the source code, repositories, and intellectual property upon delivery. I am also happy to sign a mutual NDA before we review sensitive business processes or existing codebases.',
  },
  {
    q: 'How long does it usually take to launch an MVP or AI workflow?',
    a: 'Focused AI automations or internal tools typically ship in 2 to 4 weeks. Full web or Flutter mobile MVPs usually take 4 to 10 weeks depending on integrations, with working builds shared every week from sprint one.',
  },
  {
    q: 'Do I work directly with you or with a subcontracted team?',
    a: 'You work directly with me from our first call through production launch. There are no account managers or surprise handoffs to junior developers.',
  },
];

export default function VibeCoderFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-12 sm:py-16 bg-[#FAF8F4] border-t border-[#E6DFD2]">
      <div className="shell max-w-4xl">
        <Reveal>
          <div className="mb-7 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
              Common questions
            </p>
            <h2 className="font-brand text-2xl sm:text-[34px] font-semibold text-[#161614] tracking-[-0.025em]">
              Before we start working together
            </h2>
          </div>
        </Reveal>

        <div className="border-t border-[#DFD8CA] divide-y divide-[#E6DFD2]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <Reveal key={item.q} delay={idx * 40}>
                <div>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full text-left py-4 px-1 flex items-center justify-between gap-4 hover:text-[#065F46] transition-colors cursor-pointer"
                  >
                    <h3 className="font-sans text-[14.5px] sm:text-[15.5px] font-semibold text-[#161614] leading-snug">
                      {item.q}
                    </h3>
                    <ChevronDown
                      size={16}
                      className={`text-[#78746A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#161614]' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-4 px-1 text-[13.5px] text-[#524F48] leading-relaxed max-w-3xl">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
