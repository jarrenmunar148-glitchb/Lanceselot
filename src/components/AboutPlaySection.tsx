import { StageId } from '../utils/castData';

interface AboutPlaySectionProps {
  onNavigate: (stageId: StageId) => void;
}

export function AboutPlaySection({ onNavigate }: AboutPlaySectionProps) {
  return (
    <section
      id="about-the-play"
      aria-labelledby="about-heading"
      className="scroll-mt-16 py-16 lg:py-20 border-b border-[#7C2230]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-[#E6CFD3]">
            02. About the Play
          </p>
          <h2
            id="about-heading"
            className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#FAF5EE] tracking-tight text-balance"
          >
            Behind the Gilded Parlor Door
          </h2>
        </div>

        {/* 70/30 Asymmetric Reading Canvas with Margin Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <article className="lg:col-span-8 space-y-6">
            <p className="max-w-prose text-base sm:text-[17px] leading-[1.8] text-[#F3E3E5] first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#F2C98A]">
              First staged in Copenhagen in December 1879, Henrik Ibsen’s <em className="font-serif italic">A Doll’s House</em> (<em className="font-serif italic">Et dukkehjem</em>) shocked nineteenth-century audiences by turning an ordinary bourgeois drawing room into a courtroom of conscience. Over three crisp winter days at Christmas, Nora Helmer’s cheerful domestic routine unravels when Nils Krogstad threatens to expose the forged loan she secretly secured to save her husband Torvald’s life.
            </p>

            <p className="max-w-prose text-base sm:text-[17px] leading-[1.8] text-[#F3E3E5]">
              Rather than rewarding sacrifice with melodramatic reconciliation, Ibsen exposes how social respectability depends on silence and inequality. When crisis arrives and Torvald cares only for his public standing, Nora recognizes that she has been passed from her father’s hands into her husband’s—treated as a prized ornament rather than an autonomous person.
            </p>

            <blockquote className="my-8 py-6 border-y border-[#7C2230] max-w-2xl">
              <p className="font-serif italic text-2xl sm:text-3xl text-[#FAF5EE] leading-snug">
                “I believe that before all else I am a reasonable human being, just as you are—or, at all events, that I must try and become one.”
              </p>
              <footer className="mt-3 text-xs uppercase tracking-widest text-[#E6CFD3]">
                Nora Helmer · Act III · Final Dialogue
              </footer>
            </blockquote>

            <p className="max-w-prose text-base sm:text-[17px] leading-[1.8] text-[#F3E3E5]">
              Our stage interpretation emphasizes the contrast between warm domestic surfaces and unspoken emotional isolation—asking how ordinary kindness, truth, and courage survive inside a household built for appearances.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('characters')}
                className="text-sm font-semibold text-[#F2C98A] underline underline-offset-4 hover:text-[#FAF5EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A]"
              >
                Continue to 03. Characters & Photo Archive →
              </button>
            </div>
          </article>

          {/* Right Curatorial Margin Sidebar */}
          <aside
            aria-label="Historical play facts"
            className="lg:col-span-4 bg-[#5D121E] border border-[#7C2230] rounded-xl p-6"
          >
            <h3 className="font-serif text-xl font-semibold text-[#FAF5EE] pb-3 border-b border-[#7C2230]">
              Archival Dossier
            </h3>
            <dl className="divide-y divide-[#7C2230] text-sm">
              <div className="py-3.5">
                <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
                  Original Title
                </dt>
                <dd className="mt-1 font-medium text-[#FAF5EE]">
                  Et dukkehjem (Norwegian)
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
                  World Premiere
                </dt>
                <dd className="mt-1 font-medium text-[#FAF5EE]">
                  21 December 1879 · Royal Theatre, Copenhagen
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
                  Setting & Time
                </dt>
                <dd className="mt-1 font-medium text-[#FAF5EE]">
                  The Helmer apartment · Christmas Eve to St. Stephen’s Night
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
                  Core Motifs
                </dt>
                <dd className="mt-1 text-[#F3E3E5] leading-relaxed">
                  The Christmas tree · The locked letterbox · The tarantella · Black-crossed cards · The slammed door
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
