import { useState } from 'react';
import { Upload } from 'lucide-react';
import { CAST_MEMBERS, StageId } from '../utils/castData';
import { StoredCharacterPhoto } from '../utils/photoStorage';

interface GroupMembersSectionProps {
  characterPhotos: Record<string, StoredCharacterPhoto>;
  viewMode: 'cards' | 'table';
  onViewModeChange: (mode: 'cards' | 'table') => void;
  onNavigate: (stageId: StageId) => void;
  onSelectCharacterForUpload: (characterId: string) => void;
}

export function GroupMembersSection({
  characterPhotos,
  viewMode,
  onViewModeChange,
  onNavigate,
  onSelectCharacterForUpload,
}: GroupMembersSectionProps) {
  const [failedPortraits, setFailedPortraits] = useState<Record<string, boolean>>({});

  return (
    <section
      id="group-members"
      aria-labelledby="group-members-heading"
      className="scroll-mt-16 py-16 lg:py-20 border-b border-[#7C2230]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#E6CFD3]">
              04. Group Members
            </p>
            <h2
              id="group-members-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#FAF5EE] tracking-tight text-balance"
            >
              Ensemble & Cast Directory
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#E6CFD3] max-w-2xl">
              Our ten-member company bringing Henrik Ibsen’s <em className="font-serif italic">A Doll’s House</em> to life. Custom cast portraits uploaded in Section 03 replace each stage portrait automatically.
            </p>
          </div>

          <div
            role="group"
            aria-label="Directory layout"
            className="inline-flex items-center gap-1 p-1 bg-[#3B0810] border border-[#7C2230] rounded-lg self-start"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'cards'}
              onClick={() => onViewModeChange('cards')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors duration-75 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A] ${
                viewMode === 'cards'
                  ? 'bg-[#FAF5EE] text-[#4A0B14] shadow-xs'
                  : 'bg-transparent text-[#E6CFD3] hover:text-[#FAF5EE]'
              }`}
            >
              Profile Grid
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => onViewModeChange('table')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors duration-75 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A] ${
                viewMode === 'table'
                  ? 'bg-[#FAF5EE] text-[#4A0B14] shadow-xs'
                  : 'bg-transparent text-[#E6CFD3] hover:text-[#FAF5EE]'
              }`}
            >
              Roster Table
            </button>
          </div>
        </div>

        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CAST_MEMBERS.map((member, index) => {
              const customPhoto = characterPhotos[member.id];
              const portraitUrl = customPhoto?.dataUrl || member.defaultPortraitUrl;
              const imgBroken = failedPortraits[member.id];

              return (
                <article
                  key={member.id}
                  className="bg-[#5D121E] border border-[#7C2230] rounded-xl p-5 flex items-start gap-4"
                >
                  {/* Consistent 96x96 portrait square */}
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-[#390810] border border-[#7C2230] shrink-0 flex items-center justify-center">
                    {!imgBroken ? (
                      <img
                        src={portraitUrl}
                        alt={`${member.memberName} as ${member.characterName}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedPortraits((prev) => ({ ...prev, [member.id]: true }))
                        }
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center font-serif text-2xl font-semibold text-[#FAF5EE]"
                        style={{ backgroundColor: member.accentTone }}
                        aria-hidden="true"
                      >
                        {member.initials}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#E6CFD3] tabular-nums">
                      Cast {String(index + 1).padStart(2, '0')}
                      <span aria-hidden="true"> · </span>
                      <span className="capitalize">{member.category}</span>
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF5EE] leading-tight">
                      {member.memberName}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#F2C98A]">
                      {member.role}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCharacterForUpload(member.id);
                        onNavigate('characters');
                      }}
                      aria-label={`${customPhoto ? 'Update' : 'Upload'} cast photo for ${member.memberName} as ${member.characterName}`}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#E6CFD3] hover:text-[#FAF5EE] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
                    >
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>{customPhoto ? 'Update Cast Photo' : 'Upload Cast Photo'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto bg-[#5D121E] border border-[#7C2230] rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#7C2230] bg-[#3B0810] text-xs uppercase tracking-wider text-[#E6CFD3]">
                  <th scope="col" className="py-3.5 px-5 font-semibold">
                    No.
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-semibold">
                    Member
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-semibold">
                    Role
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-semibold">
                    Portrait
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#7C2230] text-sm">
                {CAST_MEMBERS.map((member, index) => {
                  const hasPhoto = Boolean(characterPhotos[member.id]);
                  return (
                    <tr key={member.id} className="hover:bg-[#4A0B14]/60">
                      <td className="py-3.5 px-5 tabular-nums text-[#E6CFD3]">
                        {String(index + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#FAF5EE]">
                        {member.memberName}
                      </td>
                      <td className="py-3.5 px-5 text-[#F3E3E5]">
                        {member.role}
                      </td>
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCharacterForUpload(member.id);
                            onNavigate('characters');
                          }}
                          className={`text-xs font-medium underline underline-offset-4 ${
                            hasPhoto
                              ? 'text-[#86EFAC] hover:text-[#FAF5EE]'
                              : 'text-[#F2C98A] hover:text-[#FAF5EE]'
                          }`}
                        >
                          {hasPhoto ? 'Custom Photo Uploaded' : 'Stage Portrait · Upload'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-10 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('conclusion')}
            className="text-sm font-semibold text-[#F2C98A] underline underline-offset-4 hover:text-[#FAF5EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A]"
          >
            Continue to 05. Story Conclusion →
          </button>
        </div>
      </div>
    </section>
  );
}
