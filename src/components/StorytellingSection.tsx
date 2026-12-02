import { AlertTriangle, ArrowRight } from 'lucide-react';
import { AnalyticsSummary } from '../types/hr';

interface StorytellingSectionProps {
  analytics: AnalyticsSummary;
}

export function StorytellingSection({ analytics }: StorytellingSectionProps) {
  const { story } = analytics;

  return (
    <section id="story-actions" className="space-y-8 scroll-mt-24">
      {/* Main Business Storytelling Editorial Strategy Report Panel */}
      <div className="bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl shadow-[0_14px_38px_rgba(41,40,33,0.08)] overflow-hidden">
        {/* Midnight Navy & Antique Gold Executive Strategy Masthead */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#071324] via-[#0D2342] to-[#102E44] px-6 sm:px-9 py-7 text-[#FFFCF7] border-b border-[#B39460]/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 right-12 w-56 h-56 rounded-full bg-[#B39460]/14 blur-2xl"
          />
          <p className="relative text-[12px] font-semibold uppercase tracking-[0.12em] text-[#D7BE8E]">
            Context → Insight → Action · Executive Strategy Brief
          </p>
          <h2 className="relative font-display text-[23px] sm:text-[27px] leading-[1.22] tracking-[-0.015em] font-bold mt-1.5 text-[#FFFCF7]">
            The Attrition Story: From Data to Decisions
          </h2>
        </div>

        <div className="p-6 sm:p-9 lg:p-10 space-y-9">
          {/* A. HEADLINE FINDING */}
          <div className="pb-8 border-b border-[#E4D9C9]">
            <div className="w-12 h-[2px] bg-[#B39460] mb-3.5" aria-hidden="true" />
            <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#8C6D3B]">
              A. Headline Finding
            </p>
            <p
              className="mt-3 font-display text-[22px] sm:text-[27px] font-bold text-[#292821] leading-[1.3] tracking-[-0.015em] max-w-4xl"
              style={{ textWrap: 'balance' }}
            >
              {story.headlineFinding}
            </p>
          </div>

          {/* B. CONTEXT & C. INSIGHT */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 pb-8 border-b border-[#E4D9C9]">
            <div className="space-y-4 lg:pr-10 lg:border-r lg:border-[#E4D9C9]">
              <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#8C6D3B]">
                B. Context — What Happened?
              </p>
              {story.contextParagraphs.length > 0 ? (
                <div className="space-y-4 text-[15px] leading-[1.72] text-[#3F3B33]">
                  {story.contextParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              ) : (
                <p className="text-[14px] text-[#6A6156]">
                  No records match the current filter selection.
                </p>
              )}
            </div>

            <div className="space-y-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#315C55]">
                C. Insight — Why Does It Matter?
              </p>
              {story.insightParagraphs.length > 0 ? (
                <div className="space-y-4 text-[15px] leading-[1.72] text-[#3F3B33]">
                  {story.insightParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              ) : (
                <p className="text-[14px] text-[#8C6D3B]">{story.limitationMessage}</p>
              )}
            </div>
          </div>

          {/* D. RECOMMENDED ACTION SUMMARY */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#8C6D3B]">
                  D. Recommended Action — What Should HR Do Next?
                </p>
                <h3 className="font-display text-[20px] sm:text-[22px] font-bold text-[#292821] mt-1.5">
                  Three Prioritised HR Recommendations
                </h3>
              </div>
              <span className="text-[12.5px] text-[#6A6156]">
                Ranked dynamically by empirical severity in the active selection
              </span>
            </div>

            {story.insufficientData ? (
              <div
                role="status"
                className="p-5 rounded-xl bg-[#F6EFE1] border border-[#DFCEB3] flex items-start gap-3 text-sm text-[#292821]"
              >
                <AlertTriangle className="w-5 h-5 text-[#B39460] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Insufficient Sample Size for Action Ranking</p>
                  <p className="text-[13px] text-[#6A6156] mt-1 leading-relaxed">
                    {story.limitationMessage}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-1 items-stretch">
                {story.recommendations.map((rec) => {
                  const isTop = rec.priority === 1;
                  const isSecond = rec.priority === 2;
                  const accentTop = isTop
                    ? 'bg-[#0F233F]'
                    : isSecond
                      ? 'bg-[#B39460]'
                      : 'bg-[#315C55]';
                  const priorityColor = isTop
                    ? 'text-[#0F233F]'
                    : isSecond
                      ? 'text-[#8C6D3B]'
                      : 'text-[#315C55]';
                  const cardSurface = isTop
                    ? 'bg-[#FFFCF7] border-[#CBB89D] shadow-[0_10px_28px_rgba(15,35,63,0.08)]'
                    : 'bg-[#FAF6EE]/85 border-[#E4D9C9] shadow-[0_6px_18px_rgba(41,40,33,0.04)]';

                  return (
                    <article
                      key={rec.pillarKey}
                      className={`relative overflow-hidden border rounded-2xl flex flex-col justify-between transition-colors duration-150 ${cardSurface}`}
                    >
                      <div className={`h-[4px] w-full ${accentTop}`} aria-hidden="true" />

                      <div className="p-6 sm:p-7 space-y-5 flex-1">
                        <div className="space-y-2 pb-4 border-b border-[#E4D9C9]/80">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                            <span className={`font-mono font-bold uppercase tracking-[0.10em] whitespace-nowrap ${priorityColor}`}>
                              Priority 0{rec.priority}
                            </span>
                            <span className="text-[#6A6156] font-medium">{rec.owner}</span>
                          </div>

                          <h4 className="font-display text-[17.5px] font-bold text-[#292821] leading-[1.32]">
                            {rec.title}
                          </h4>
                        </div>

                        <div className="space-y-4 text-[13.5px] leading-[1.64] text-[#4E493F]">
                          <div>
                            <span className="font-semibold text-[#292821] block text-[11px] uppercase tracking-[0.08em] mb-1">
                              Business Problem
                            </span>
                            <span>{rec.problem}</span>
                          </div>

                          <div className="pt-3 border-t border-[#E4D9C9]/60">
                            <span className="font-semibold text-[#292821] block text-[11px] uppercase tracking-[0.08em] mb-1">
                              Supporting Evidence
                            </span>
                            <span className="tabular-nums text-[#292821]">{rec.evidence}</span>
                          </div>

                          <div className="pt-3 border-t border-[#E4D9C9]/60">
                            <span className="font-semibold text-[#292821] block text-[11px] uppercase tracking-[0.08em] mb-1">
                              Specific HR Intervention
                            </span>
                            <span>{rec.intervention}</span>
                          </div>

                          <div className="pt-3 border-t border-[#E4D9C9]/60">
                            <span className="font-semibold text-[#292821] block text-[11px] uppercase tracking-[0.08em] mb-1">
                              Why Prioritised Now
                            </span>
                            <span>{rec.rationale}</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-6 sm:px-7 py-5 bg-[#EFE7DA]/85 border-t border-[#E4D9C9] space-y-2.5 text-[12.5px] leading-relaxed">
                        <div className="flex items-start gap-2 text-[#22443F] font-semibold">
                          <ArrowRight className="w-4 h-4 mt-0.5 shrink-0 text-[#315C55]" aria-hidden="true" />
                          <span>{rec.proposedTarget}</span>
                        </div>
                        <p className="text-[#4E493F] pt-1 border-t border-[#E4D9C9]/70">
                          <span className="font-semibold text-[#292821]">KPI:</span> {rec.kpi}
                        </p>
                        <p className="text-[#6A6156]">
                          <span className="font-semibold text-[#292821]">Cadence:</span> {rec.reviewFrequency}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
