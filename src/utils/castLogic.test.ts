import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAST_MEMBERS,
  PRODUCTION_STAGES,
  STORY_CONCLUSION,
  filterCharacters,
  getAdjacentStage,
  getCharacterJourneySummary,
  getNextStoryBeatIndex,
  getStageIndex,
  validateImageFile,
} from './castData';

test('includes all 5 production process stages ending at Story Conclusion', () => {
  assert.deepEqual(
    PRODUCTION_STAGES.map((s) => s.label),
    [
      'HOME',
      'ABOUT THE PLAY',
      'CHARACTERS',
      'GROUP MEMBERS',
      'CONCLUSION',
    ]
  );
});

test('includes all 10 group members, exact roles, portraits, and 3-act story beats', () => {
  assert.equal(CAST_MEMBERS.length, 10);
  const expectedPairs: Array<[string, string]> = [
    ['Xyra', 'Nora Helmer – main character'],
    ['Apple', 'Mrs. Linde – Nora’s friend'],
    ['Mica', 'Anne-Marie – Nora’s former nurse/maid'],
    ['Jarren', 'Torvald Helmer – Nora’s husband'],
    ['Gabriel', 'Nils Krogstad – bank employee'],
    ['Kyla', 'Helene – the Helmers’ maid'],
    ['Josh', 'Dr. Rank – Torvald’s close friend'],
    ['Rachelle', 'Emmy Helmer – Nora and Torvald’s child'],
    ['Crystal', 'Bob Helmer – Nora and Torvald’s child'],
    ['Prima', 'Ivar Helmer – Nora and Torvald’s child'],
  ];

  assert.deepEqual(
    CAST_MEMBERS.map((m) => [m.memberName, m.role]),
    expectedPairs
  );

  for (const member of CAST_MEMBERS) {
    assert.ok(member.defaultPortraitUrl.startsWith('/src/assets/images/'));
    assert.equal(member.storyBeats.length, 3);
    assert.deepEqual(
      member.storyBeats.map((b) => b.act),
      ['Act I', 'Act II', 'Act III']
    );
    for (const beat of member.storyBeats) {
      assert.ok(beat.internalShift.length > 20);
      assert.ok(beat.narrative.length > 20);
      assert.ok(beat.quote.length > 5);
    }
  }
});

test('getCharacterJourneySummary returns progressive internal journey stages across acts', () => {
  const nora = CAST_MEMBERS[0];
  const act1 = getCharacterJourneySummary(nora, 0);
  const act2 = getCharacterJourneySummary(nora, 1);
  const act3 = getCharacterJourneySummary(nora, 2);
  const fallback = getCharacterJourneySummary(nora, 99);

  assert.equal(act1.overallArc, nora.dramaticArc);
  assert.equal(act1.stepLabel, 'Act I · Opening Tension');
  assert.equal(act2.stepLabel, 'Act II · Rising Reckoning');
  assert.equal(act3.stepLabel, 'Act III · Final Transformation');
  assert.notEqual(act1.internalShift, act2.internalShift);
  assert.notEqual(act2.internalShift, act3.internalShift);
  assert.deepEqual(fallback, act1);
});

test('filterCharacters filters accurately by category and search query', () => {
  const children = filterCharacters(CAST_MEMBERS, 'children', '');
  assert.equal(children.length, 3);
  assert.deepEqual(
    children.map((c) => c.memberName),
    ['Rachelle', 'Crystal', 'Prima']
  );

  const searchXyra = filterCharacters(CAST_MEMBERS, 'all', 'xyra');
  assert.equal(searchXyra.length, 1);
  assert.equal(searchXyra[0].characterName, 'Nora Helmer');

  const combined = filterCharacters(CAST_MEMBERS, 'visitors', 'krogstad');
  assert.equal(combined.length, 1);
  assert.equal(combined[0].memberName, 'Gabriel');
});

test('stage navigation and story beat progression helpers wrap cleanly', () => {
  assert.equal(getStageIndex('home'), 0);
  assert.equal(getStageIndex('group-members'), 3);
  assert.equal(getStageIndex('conclusion'), 4);
  assert.equal(getAdjacentStage('home', 'prev'), null);
  assert.equal(getAdjacentStage('home', 'next')?.id, 'about-the-play');
  assert.equal(getAdjacentStage('group-members', 'next')?.id, 'conclusion');
  assert.equal(getAdjacentStage('conclusion', 'next'), null);
  assert.equal(getAdjacentStage('characters', 'prev')?.id, 'about-the-play');
  assert.equal(getAdjacentStage('characters', 'next')?.id, 'group-members');
  assert.equal(getNextStoryBeatIndex(0, 3), 1);
  assert.equal(getNextStoryBeatIndex(1, 3), 2);
  assert.equal(getNextStoryBeatIndex(2, 3), 0);
});

test('validateImageFile accepts valid images and rejects invalid or oversized files', () => {
  assert.equal(
    validateImageFile({ name: 'nora.jpg', type: 'image/jpeg', size: 2048 }).valid,
    true
  );
  assert.equal(
    validateImageFile({ name: 'cast.png', type: '', size: 1024 }).valid,
    true
  );
  assert.equal(
    validateImageFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 }).valid,
    false
  );
  assert.equal(
    validateImageFile({ name: 'notes.pdf', type: 'application/pdf', size: 2048 }).valid,
    false
  );
  assert.equal(
    validateImageFile({ name: 'huge.png', type: 'image/png', size: 20 * 1024 * 1024 }).valid,
    false
  );
});

test('story conclusion covers full Act III resolution, closing quote, and dialogues PDF link', () => {
  assert.equal(STORY_CONCLUSION.paragraphs.length, 3);
  assert.equal(STORY_CONCLUSION.keyMoments.length, 3);
  assert.equal(STORY_CONCLUSION.takeaways.length, 3);
  assert.ok(STORY_CONCLUSION.stageImageUrl.startsWith('/src/assets/images/'));
  assert.ok(STORY_CONCLUSION.closingQuote.includes('educate myself'));
  assert.equal(
    STORY_CONCLUSION.dialoguesUrl,
    "https://socrates.acadiau.ca/courses/engl/rcunningham/1406_21-22/txts/A_Doll's_House.pdf"
  );
});
