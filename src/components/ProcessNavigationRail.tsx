import { ArrowRight } from 'lucide-react';
import { PRODUCTION_STAGES, StageId } from '../utils/castData';

interface ProcessNavigationRailProps {
  activeStage: StageId;
  onSelectStage: (stageId: StageId) => void;
}

export function ProcessNavigationRail({
  activeStage,
  onSelectStage,
}: ProcessNavigationRailProps) {
  return (
    <section
      aria-label="Production archive sequence"
      className="bg-[#3B0810] border-b border-[#7C2230]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <p className="text-xs font-medium tracking-wider uppercase text-[#E6CFD3]">
            Archive Progression
          </p>
          <p className="text-xs text-[#E6CFD3]">
            Follow each chapter from overview to story conclusion
          </p>
        </div>

        <nav
          aria-label="Five-step exhibition route"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {PRODUCTION_STAGES.map((stage, index) => {
            const isActive = activeStage === stage.id;
            return (
              <div key={stage.id} className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectStage(stage.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A] ${
                    isActive
                      ? 'bg-[#FAF5EE] text-[#4A0B14]'
                      : 'bg-[#5D121E] text-[#FAF5EE] border border-[#7C2230] hover:border-[#F2C98A] hover:text-[#F2C98A]'
                  }`}
                >
                  <span className="tabular-nums opacity-75">{stage.step}</span>
                  <span>{stage.label}</span>
                </button>
                {index < PRODUCTION_STAGES.length - 1 && (
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[#C9A3A9] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
