import { useEffect, useRef, useState } from 'react';

export const SECTION_TABS = [
  { id: 'workforce-mix', label: 'Who Is Leaving' },
  { id: 'drivers', label: 'Attrition Drivers' },
  { id: 'high-performers', label: 'High Performers' },
  { id: 'story-actions', label: 'Story & Actions' },
  { id: 'exports', label: 'Exports' },
] as const;

type SectionId = (typeof SECTION_TABS)[number]['id'];

export function SectionNavBar() {
  const [activeId, setActiveId] = useState<SectionId>('workforce-mix');
  const navRef = useRef<HTMLElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<SectionId, HTMLAnchorElement | null>>>({});

  useEffect(() => {
    const updateActiveSection = () => {
      const scrollTop = window.scrollY;
      const navHeight = navRef.current?.getBoundingClientRect().height ?? 52;
      const offset = navHeight + 56;

      if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 40) {
        setActiveId('exports');
        return;
      }

      let current: SectionId = 'workforce-mix';
      for (const tab of SECTION_TABS) {
        const el = document.getElementById(tab.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          current = tab.id;
        }
      }
      setActiveId(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  const handleTabClick = (e: React.MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    e.preventDefault();
    setActiveId(id);

    const target = document.getElementById(id);
    if (target) {
      const navHeight = navRef.current?.getBoundingClientRect().height ?? 52;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 28;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
      window.history.replaceState(null, '', `#${id}`);
    }

    const scroller = scrollerRef.current;
    const tabEl = tabRefs.current[id];
    if (scroller && tabEl) {
      const scrollTarget =
        tabEl.offsetLeft - scroller.clientWidth / 2 + tabEl.clientWidth / 2;
      scroller.scrollTo({ left: Math.max(0, scrollTarget), behavior: 'smooth' });
    }
  };

  return (
    <nav
      ref={navRef}
      aria-label="Primary section navigation"
      className="sticky top-0 z-30 bg-[#FFFCF7]/95 backdrop-blur-md border-y border-[#E4D9C9] shadow-[0_6px_18px_rgba(41,40,33,0.06)]"
    >
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-[#B39460]/50 to-transparent"
      />
      <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={scrollerRef}
          className="flex items-center justify-start sm:justify-between lg:justify-start gap-1 sm:gap-2 overflow-x-auto no-scrollbar"
        >
          {SECTION_TABS.map((tab) => {
            const isActive = activeId === tab.id;
            return (
              <a
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                href={`#${tab.id}`}
                onClick={(e) => handleTabClick(e, tab.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative inline-flex items-center min-h-[48px] px-3.5 sm:px-5 py-3 font-display text-[13.5px] sm:text-[14px] tracking-[-0.005em] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#315C55] ${
                  isActive
                    ? 'text-[#292821] font-semibold bg-[#EFE7DA]/75'
                    : 'text-[#6A6156] font-medium hover:text-[#292821] hover:bg-[#EFE7DA]/40'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2.5 bottom-0 h-[2.5px] rounded-full transition-opacity duration-150 ${
                    isActive ? 'bg-[#B39460] opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
