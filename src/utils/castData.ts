export type StageId =
  | 'home'
  | 'about-the-play'
  | 'characters'
  | 'group-members'
  | 'conclusion';

export interface ProductionStage {
  id: StageId;
  step: string;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const PRODUCTION_STAGES: ProductionStage[] = [
  {
    id: 'home',
    step: '01',
    label: 'HOME',
    shortLabel: 'Home',
    subtitle: 'Exhibition frontispiece & production overview',
  },
  {
    id: 'about-the-play',
    step: '02',
    label: 'ABOUT THE PLAY',
    shortLabel: 'About',
    subtitle: 'Ibsen’s 1879 domestic tragedy & historical context',
  },
  {
    id: 'characters',
    step: '03',
    label: 'CHARACTERS',
    shortLabel: 'Characters',
    subtitle: 'Dramatis personae & accessible portrait archive',
  },
  {
    id: 'group-members',
    step: '04',
    label: 'GROUP MEMBERS',
    shortLabel: 'Group Members',
    subtitle: 'Full cast roster & production company directory',
  },
  {
    id: 'conclusion',
    step: '05',
    label: 'CONCLUSION',
    shortLabel: 'Conclusion',
    subtitle: 'Complete resolution & closing meaning of A Doll’s House',
  },
];

export type CharacterCategory = 'all' | 'household' | 'visitors' | 'children';

export interface StoryBeat {
  act: string;
  beatTitle: string;
  internalShift: string;
  narrative: string;
  quote: string;
}

export interface CastMember {
  id: string;
  memberName: string;
  characterName: string;
  role: string;
  category: Exclude<CharacterCategory, 'all'>;
  initials: string;
  accentTone: string;
  defaultPortraitUrl: string;
  dramaticArc: string;
  keyLine: string;
  motif: string;
  storyBeats: [StoryBeat, StoryBeat, StoryBeat];
}

export const CAST_MEMBERS: CastMember[] = [
  {
    id: 'nora-helmer',
    memberName: 'Xyra',
    characterName: 'Nora Helmer',
    role: 'Nora Helmer – main character',
    category: 'household',
    initials: 'NH',
    accentTone: '#8C2D19',
    defaultPortraitUrl: '/src/assets/images/char_nora_helmer_1795875483318.jpg',
    dramaticArc:
      'Outwardly playful and dutiful inside her husband’s parlor, Nora secretly forged a bond to save Torvald’s life—a secret that unravels into quiet, uncompromising self-determination.',
    keyLine: '“I believe that before all else I am a reasonable human being, just as you are.”',
    motif: 'Macaroons · The Tarantella Shawl · The Front Door',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'The Secret She Carried for Love',
        internalShift:
          'Playful affection hides quiet vigilance as Nora guards the secret debt she believes proves her devotion.',
        narrative:
          'Behind playful songs and hidden macaroons, Nora quietly bears years of late-night copying and self-denial—proud only that her secret loan kept her dying husband alive.',
        quote: '“It was wonderful to feel that I had saved Torvald’s life.”',
      },
      {
        act: 'Act II',
        beatTitle: 'Dancing Through Quiet Terror',
        internalShift:
          'Dread fractures her rehearsed charm while she clings to the hope that Torvald will shield her in love.',
        narrative:
          'As Krogstad’s letter drops behind brass and oak, Nora dances the tarantella with wild desperation—still hoping Torvald will step forward and take her blame out of love.',
        quote: '“Thirty-one hours to live. How shall I ever get through them?”',
      },
      {
        act: 'Act III',
        beatTitle: 'Stepping Beyond the Doll’s House',
        internalShift:
          'Romantic illusion gives way to sober clarity, freeing Nora to claim her conscience and step outside.',
        narrative:
          'When Torvald thinks only of his own reputation, Nora’s illusion breaks softly and completely. Removing her costume, she chooses truth—leaving behind everything she knows to find out who she truly is.',
        quote: '“I believe that before all else I am a reasonable human being, just as you are.”',
      },
    ],
  },
  {
    id: 'mrs-linde',
    memberName: 'Apple',
    characterName: 'Mrs. Linde',
    role: 'Mrs. Linde – Nora’s friend',
    category: 'visitors',
    initials: 'KL',
    accentTone: '#3F4E4F',
    defaultPortraitUrl: '/src/assets/images/char_mrs_linde_1795875484575.jpg',
    dramaticArc:
      'Kristine Linde arrives widowed and weathered by necessity. Her clear-eyed honesty acts as a foil to Nora’s illusions, and she ultimately refuses to let truth remain buried.',
    keyLine: '“We both need each other. Two shipwrecked people can join hands.”',
    motif: 'Needlework · Winter Coat · Quiet Candlelight',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'A Life Spent Carrying Others',
        internalShift:
          'Exhausted from years of self-sacrifice, Kristine enters seeking steadiness and a purpose of her own.',
        narrative:
          'Having married without love to feed her ailing mother and young brothers, Kristine arrives in Christiania empty-handed—seeking only honest work and a quiet reason to keep going.',
        quote: '“My mother is dead now; the boys are grown. I have nothing left to live for—except work.”',
      },
      {
        act: 'Act II',
        beatTitle: 'Seeing What Nora Cannot See',
        internalShift:
          'Watchful empathy turns into moral resolve as she refuses to leave her friend trapped in silence.',
        narrative:
          'Through worn hands and patient silence, Kristine recognizes the fragile falsehood inside the Helmer parlor and refuses to let her friend live inside fear.',
        quote: '“Nora, you are still a child in many ways—and this deception must end.”',
      },
      {
        act: 'Act III',
        beatTitle: 'Two Shipwrecked Hearts Reunited',
        internalShift:
          'Old bitterness softens into shared grace as Kristine chooses candor and mutual care over pride.',
        narrative:
          'In one quiet evening with Krogstad, Kristine offers forgiveness instead of pride—proving that love begins when two broken people choose honesty over fear.',
        quote: '“We both need each other. Two shipwrecked people can join hands.”',
      },
    ],
  },
  {
    id: 'anne-marie',
    memberName: 'Mica',
    characterName: 'Anne-Marie',
    role: 'Anne-Marie – Nora’s former nurse/maid',
    category: 'household',
    initials: 'AM',
    accentTone: '#6B4F3B',
    defaultPortraitUrl: '/src/assets/images/char_anne_marie_1795875484302.jpg',
    dramaticArc:
      'Having raised Nora and now tending Nora’s own children, Anne-Marie embodies generational sacrifice and silent tenderness inside the bourgeois household.',
    keyLine: '“Poor little Miss Nora, she had no mother but me.”',
    motif: 'Nursery Apron · Wool Shawl · Hearthside',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'Tenderness Born of Sacrifice',
        internalShift:
          'Quietly bearing an old maternal wound, Anne-Marie pours unconditional warmth into the Helmer nursery.',
        narrative:
          'Years ago, poverty forced Anne-Marie to leave her own daughter with strangers so she could nurse motherless Nora—giving a lonely child the only warmth she ever knew.',
        quote: '“A poor girl who has lost her way cannot keep her own child; I was glad of a good place.”',
      },
      {
        act: 'Act II',
        beatTitle: 'Listening Beside the Nursery Door',
        internalShift:
          'Unspoken sorrow surfaces as she senses Nora’s dread of leaving the children behind.',
        narrative:
          'When Nora trembles and asks whether her children could ever forget their mother, Anne-Marie answers gently—carrying unspoken sorrow in every stitch of wool.',
        quote: '“Poor little Miss Nora, she had no mother but me.”',
      },
      {
        act: 'Act III',
        beatTitle: 'Keeper of the Sleeping Children',
        internalShift:
          'Steadfast duty steadies the household while the adult certainties downstairs fracture.',
        narrative:
          'As midnight closes over the parlor and Nora steps into the winter dark, Anne-Marie remains the quiet, steadfast shelter waiting behind the nursery door.',
        quote: '“The little ones are fast asleep, safe and warm inside.”',
      },
    ],
  },
  {
    id: 'torvald-helmer',
    memberName: 'Jarren',
    characterName: 'Torvald Helmer',
    role: 'Torvald Helmer – Nora’s husband',
    category: 'household',
    initials: 'TH',
    accentTone: '#2C3639',
    defaultPortraitUrl: '/src/assets/images/char_torvald_helmer_1795875485697.jpg',
    dramaticArc:
      'Newly appointed bank manager and guardian of outward respectability, Torvald cherishes Nora as a fragile ornament—until crisis exposes the shallowness of his chivalry.',
    keyLine: '“Is that my little skylark twittering out there?”',
    motif: 'Locked Letterbox · Study Lamp · Bank Ledger',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'Pride Behind Closed Study Doors',
        internalShift:
          'Complacent authority mistakes Nora’s obedience for harmony as Torvald savors his promotion.',
        narrative:
          'On the brink of his bank promotion, Torvald delights in calling Nora his little songbird—mistaking gentle condescension and financial mastery for devotion.',
        quote: '“Is that my little skylark twittering out there?”',
      },
      {
        act: 'Act II',
        beatTitle: 'A Moral Judge Blind to Grace',
        internalShift:
          'Rigid self-righteousness hardens his judgment, leaving him blind to the love behind Nora’s secret.',
        narrative:
          'Clinging to spotless public honor, Torvald refuses to forgive Krogstad’s past mistake—never realizing his own wife committed the very same act to keep him breathing.',
        quote: '“An atmosphere of lies infects and poisons the whole life of a home.”',
      },
      {
        act: 'Act III',
        beatTitle: 'Awakening Too Late in an Empty Room',
        internalShift:
          'Panic exposes his vanity before disbelief and regret settle over the silent parlor.',
        narrative:
          'When fear makes him lash out and relief makes him instantly forget, Torvald sees too late how little he knew the woman he loved—left alone listening to the latch close.',
        quote: '“The miracle of miracles—could we ever become strangers no longer?”',
      },
    ],
  },
  {
    id: 'nils-krogstad',
    memberName: 'Gabriel',
    characterName: 'Nils Krogstad',
    role: 'Nils Krogstad – bank employee',
    category: 'visitors',
    initials: 'NK',
    accentTone: '#4A3728',
    defaultPortraitUrl: '/src/assets/images/char_nils_krogstad_1795875485515.jpg',
    dramaticArc:
      'Desperate to reclaim his stained reputation at the bank, Krogstad wields Nora’s forged signature as leverage—yet rediscovers conscience through Kristine Linde’s grace.',
    keyLine: '“Even my sons are growing up now. For their sake I must win back respect.”',
    motif: 'Stamped Promissory Note · Overcoat · Falling Snow',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'A Father Fighting for One Second Chance',
        internalShift:
          'Humiliation and paternal pride drive Nils to defend the one foothold keeping his name intact.',
        narrative:
          'Scarred by one old mistake and ostracized by polite society, Krogstad clings to his modest bank post not out of malice, but so his growing sons can walk without shame.',
        quote: '“Even my sons are growing up now. For their sake I must win back respect.”',
      },
      {
        act: 'Act II',
        beatTitle: 'Bitterness Cornered by Dismissal',
        internalShift:
          'Cornered by rejection, wounded pride hardens into cold leverage behind the letterbox door.',
        narrative:
          'Dismissed without mercy, Krogstad drops the sealed bond into the letterbox—trapped between hardened desperation and a faint memory of who he once wanted to be.',
        quote: '“When I was pushed down into the mud, I became as hard as the world around me.”',
      },
      {
        act: 'Act III',
        beatTitle: 'Redeemed by Unconditional Trust',
        internalShift:
          'Long-buried conscience awakens when Kristine’s trust restores his dignity without demand.',
        narrative:
          'Moved to tears when Kristine reaches out her hand in the cold parlor, Krogstad returns Nora’s promissory note—choosing mercy over revenge for the first time in years.',
        quote: '“I never felt such happiness in my life. Let me undo the wrong I did.”',
      },
    ],
  },
  {
    id: 'helene',
    memberName: 'Kyla',
    characterName: 'Helene',
    role: 'Helene – the Helmers’ maid',
    category: 'household',
    initials: 'HE',
    accentTone: '#5C5346',
    defaultPortraitUrl: '/src/assets/images/char_helene_1795875487668.jpg',
    dramaticArc:
      'Attentive to doors, parcels, and visiting cards, Helene maintains the polished domestic choreography that keeps the Helmer household running smoothly.',
    keyLine: '“A gentleman called just now, ma’am, and left this card.”',
    motif: 'Silver Tray · Parlor Threshold · Visiting Cards',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'Keeper of the Threshold',
        internalShift:
          'Measured composure maintains seasonal order at the doorway before guests unsettle the room.',
        narrative:
          'From carrying pine boughs and holiday parcels to announcing guests, Helene quietly preserves the warmth and grace that welcome visitors into the Helmers’ parlor.',
        quote: '“Shall I bring in the Christmas tree now, ma’am?”',
      },
      {
        act: 'Act II',
        beatTitle: 'Silent Witness to Rising Shadows',
        internalShift:
          'Discrete attentiveness registers every strained knock while shielding household poise.',
        narrative:
          'Each knock at the hall door grows heavier—yet Helene delivers letters, cloaks, and whispered arrivals with practiced calm while the household trembles.',
        quote: '“A gentleman called just now, ma’am, and left this card.”',
      },
      {
        act: 'Act III',
        beatTitle: 'Candlelight Before the Final Silence',
        internalShift:
          'Hushed restraint lingers at the parlor threshold as the night’s reckoning unfolds.',
        narrative:
          'Late into St. Stephen’s night, Helene carries Dr. Rank’s parting calling cards and tends the dying lamp—the last quiet presence before Nora and Torvald face the truth.',
        quote: '“He only stepped in for a moment, and slipped these into the box.”',
      },
    ],
  },
  {
    id: 'dr-rank',
    memberName: 'Josh',
    characterName: 'Dr. Rank',
    role: 'Dr. Rank – Torvald’s close friend',
    category: 'visitors',
    initials: 'DR',
    accentTone: '#3B3B58',
    defaultPortraitUrl: '/src/assets/images/char_dr_rank_1795875488436.jpg',
    dramaticArc:
      'Afflicted by hereditary illness, Dr. Rank brings unvarnished candor and quiet devotion into the parlor, leaving behind black-crossed calling cards as his final farewell.',
    keyLine: '“Before long I shall perhaps be sleeping under the winter turf.”',
    motif: 'Black-Crossed Calling Card · Evening Cigar · Lantern',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'Laughter Masking a Counting Clock',
        internalShift:
          'Wry humor shields private decline as Rank borrows warmth from the Helmers’ hearth.',
        narrative:
          'A daily guest at the Helmer hearth, Dr. Rank hides his failing health behind dry wit—treasuring the few bright hours he shares beside Nora’s lamp.',
        quote: '“There is nothing so good as a warm room when winter settles outside.”',
      },
      {
        act: 'Act II',
        beatTitle: 'A Quiet Confession in Twilight',
        internalShift:
          'Unsentimental honesty strips away polite distance, allowing silent devotion to be spoken.',
        narrative:
          'Knowing his days are numbered, Dr. Rank speaks openly of his silent love for Nora—asking nothing in return except permission to depart with dignity.',
        quote: '“Before long I shall perhaps be sleeping under the winter turf.”',
      },
      {
        act: 'Act III',
        beatTitle: 'Two Black Crosses in the Letterbox',
        internalShift:
          'Stoic acceptance replaces longing as he leaves a quiet farewell and steps away.',
        narrative:
          'After lighting one final cigar at Torvald’s study table, Dr. Rank slips his black-crossed calling cards into the box and closes his own door softly forever.',
        quote: '“Thanks for the light. Sleep well.”',
      },
    ],
  },
  {
    id: 'emmy-helmer',
    memberName: 'Rachelle',
    characterName: 'Emmy Helmer',
    role: 'Emmy Helmer – Nora and Torvald’s child',
    category: 'children',
    initials: 'EH',
    accentTone: '#7D4E57',
    defaultPortraitUrl: '/src/assets/images/char_emmy_helmer_1795875486811.jpg',
    dramaticArc:
      'The Helmers’ spirited daughter whose innocence highlights what Nora risks—and what Nora refuses to pass down—within a household built on appearances.',
    keyLine: '“Mama, look what we brought back from the snow!”',
    motif: 'Wrapped Doll · Winter Mittens · Christmas Ribbons',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'Snowflakes & Unwrapped Ribbons',
        internalShift:
          'Untroubled delight fills the parlor, illuminating the fragile peace Nora fears losing.',
        narrative:
          'Bursting through the door rosy-cheeked from the winter boulevard, Emmy brings unfiltered joy—reminding the parlor what childhood feels like before fear enters.',
        quote: '“Mama, look what we brought back from the snow!”',
      },
      {
        act: 'Act II',
        beatTitle: 'A Doll Held Close in Wonder',
        internalShift:
          'Playful innocence unconsciously mirrors the scripted world Nora is beginning to question.',
        narrative:
          'Playing gently with her new dress-up doll while Nora watches in silent heartbreak, Emmy becomes the living mirror of Nora’s deepest maternal ache.',
        quote: '“See, Mama, she has a ribbon just like mine!”',
      },
      {
        act: 'Act III',
        beatTitle: 'Sleeping While the House Changes Forever',
        internalShift:
          'Peaceful sleep upstairs holds the promise of a freer honesty waiting beyond the parlor.',
        narrative:
          'Tucked safely beneath warm blankets upstairs, Emmy sleeps peacefully—carrying Nora’s quiet prayer that she will grow up freer and truer than her mother was allowed to be.',
        quote: '“Goodnight, Mama—will you see us in the morning?”',
      },
    ],
  },
  {
    id: 'bob-helmer',
    memberName: 'Crystal',
    characterName: 'Bob Helmer',
    role: 'Bob Helmer – Nora and Torvald’s child',
    category: 'children',
    initials: 'BH',
    accentTone: '#526760',
    defaultPortraitUrl: '/src/assets/images/char_bob_helmer_1795875487075.jpg',
    dramaticArc:
      'Lively and curious, Bob shares games of hide-and-seek in the sitting room, underscoring the warmth Nora must leave behind to become whole.',
    keyLine: '“We chased each other all along the boulevard!”',
    motif: 'Wooden Sword · Hide-and-Seek · Yuletide Tree',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'Hide-and-Seek Beneath the Tree',
        internalShift:
          'Exuberant play turns the parlor into a haven before adult anxieties intrude.',
        narrative:
          'Laughing under the parlor tables while Nora crawls beside him, Bob captures the fleeting, golden warmth of a family at peace.',
        quote: '“We chased each other all along the boulevard!”',
      },
      {
        act: 'Act II',
        beatTitle: 'A Question Asked Without Knowing',
        internalShift:
          'Childhood curiosity catches the sudden hush descending over the sitting room.',
        narrative:
          'Peeking back toward the sitting room when Anne-Marie ushers the children away, Bob senses the sudden hush that falls whenever Krogstad’s shadow passes.',
        quote: '“Why can’t we stay and help light the candles, Mama?”',
      },
      {
        act: 'Act III',
        beatTitle: 'The Memory of a Mother’s Hands',
        internalShift:
          'Quiet trust rests upstairs while the household transforms forever beneath him.',
        narrative:
          'Though too young to understand the storm downstairs, Bob sleeps holding his wooden toy—remembering a mother who fought silently to protect her family.',
        quote: '“Tomorrow we’ll build the biggest snow fort outside!”',
      },
    ],
  },
  {
    id: 'ivar-helmer',
    memberName: 'Prima',
    characterName: 'Ivar Helmer',
    role: 'Ivar Helmer – Nora and Torvald’s child',
    category: 'children',
    initials: 'IH',
    accentTone: '#615548',
    defaultPortraitUrl: '/src/assets/images/char_ivar_helmer_1795875488192.jpg',
    dramaticArc:
      'Youngest of the Helmer children, Ivar anchors the tenderness of Act I’s holiday morning before adult reckonings transform the room.',
    keyLine: '“Show us the parcels under the tree, Mama!”',
    motif: 'Brass Horn · Nursery Door · Paper Garlands',
    storyBeats: [
      {
        act: 'Act I',
        beatTitle: 'Bright Eyes on Christmas Morning',
        internalShift:
          'Eager wonder warms the holiday morning, deepening the silent weight Nora carries.',
        narrative:
          'Smallest in the household, Ivar reaches eagerly for the paper parcels—awakening Nora’s tenderness even as the weight of her debt closes in.',
        quote: '“Show us the parcels under the tree, Mama!”',
      },
      {
        act: 'Act II',
        beatTitle: 'Quiet Footsteps Up the Stairs',
        internalShift:
          'Seeking reassurance on the darkened stairs, he leaves behind a sobering stillness.',
        narrative:
          'Led softly back to the nursery by Anne-Marie, Ivar leaves behind a heavy silence that makes Nora face the cost of staying—or leaving.',
        quote: '“Hold my hand, Anne-Marie, it’s dark on the stairs.”',
      },
      {
        act: 'Act III',
        beatTitle: 'Tomorrow’s Unwritten Promise',
        internalShift:
          'Unblemished stillness symbolizes the honest future Nora refuses to barter away.',
        narrative:
          'In the quiet hush after midnight, Ivar represents the generation Nora refuses to raise inside pretense—giving weight to every step she takes out the door.',
        quote: '“I’ll wait by the window when morning comes.”',
      },
    ],
  },
];

export interface StoryConclusionData {
  headline: string;
  subheadline: string;
  paragraphs: string[];
  closingQuote: string;
  quoteAttribution: string;
  stageImageUrl: string;
  stageImageAlt: string;
  stageCaption: string;
  dialoguesUrl: string;
  keyMoments: Array<{ title: string; summary: string }>;
  takeaways: Array<{ label: string; title: string; detail: string }>;
}

export const STORY_CONCLUSION: StoryConclusionData = {
  headline: 'The Closing Door & Full Story Conclusion',
  subheadline:
    'How Henrik Ibsen brings three acts of hidden debt, illusion, and quiet endurance to an unforgettable reckoning on St. Stephen’s night.',
  paragraphs: [
    'The conclusion of A Doll’s House arrives late at night after the Helmers return from the upstairs masquerade ball. While Kristine Linde and Nils Krogstad find honest reconciliation in the parlor—choosing forgiveness over bitterness—Torvald finally unlocks the letterbox and reads Krogstad’s letter exposing the forged loan Nora signed years earlier to save his life.',
    'For three days Nora quietly hoped for a “wonderful thing”: that Torvald would step forward, defend her love, and take the blame upon himself. Instead, Torvald erupts in panic over his ruined reputation, calling her a hypocrite and declaring her unfit to raise their children. Moments later, when Helene delivers Krogstad’s second note returning the promissory bond untouched, Torvald instantly flips to triumphant relief—“I am saved!”—and tries to sweep the cruelty aside as if nothing happened.',
    'In that instant, Nora’s lifelong illusion breaks completely. She steps out of her masquerade costume, puts on ordinary winter clothes, and sits across the table from Torvald for their first honest conversation in eight years. Calmly she explains that neither her father nor her husband ever truly knew or loved her—they treated her as a doll to be dressed up, praised, and kept silent. Refusing to live inside a pretense any longer, Nora returns her wedding ring, leaves her keys behind, and steps out through the front door into the winter night to discover who she truly is.',
  ],
  closingQuote:
    '“I must try and educate myself—you are not the man to help me in that. I must do that for myself. And that is why I am going to leave you now.”',
  quoteAttribution: 'Nora Helmer · Act III · Before the Final Door Closes',
  stageImageUrl: '/src/assets/images/pictorial_final_door_vertical_1796209889654.jpg',
  stageImageAlt:
    'Vertical stage photograph of the tall dark oak front door standing open to snowy winter twilight at the end of Act III, framed by crimson velvet drapes and a warm oil lamp',
  stageCaption:
    'Final Tableau — The heavy front door opens onto crisp winter air as Nora chooses truth over a rehearsed life.',
  dialoguesUrl:
    "https://socrates.acadiau.ca/courses/engl/rcunningham/1406_21-22/txts/A_Doll's_House.pdf",
  keyMoments: [
    {
      title: 'The Truth in the Letterbox',
      summary:
        'Torvald reads Krogstad’s accusation and cares only for his own public standing, shattering Nora’s faith in his devotion.',
    },
    {
      title: 'The Returned Bond & Hollow Pardon',
      summary:
        'Prompted by Kristine, Krogstad returns Nora’s forged note—yet Torvald’s instant shift from anger to patronizing forgiveness proves the marriage was built on appearances.',
    },
    {
      title: 'The Door Closes Behind Nora',
      summary:
        'Leaving behind her costume, keys, and wedding ring, Nora departs to become an independent, reasoning human being, leaving Torvald alone in the silent room.',
    },
  ],
  takeaways: [
    {
      label: 'What Ends',
      title: 'The Illusion of the Doll’s House',
      detail:
        'A household sustained by pet names, financial dependency, and unspoken sacrifice collapses the moment honesty enters the room.',
    },
    {
      label: 'What Remains',
      title: 'Honesty Over Respectability',
      detail:
        'While Nora leaves to rebuild herself from scratch, Kristine and Krogstad show that real partnership begins only when two people face the truth together.',
    },
    {
      label: 'Why It Endures',
      title: 'A Door Heard Around the World',
      detail:
        'Since 1879, the sound of Nora closing that front door still challenges every audience to ask what genuine love, equality, and dignity require.',
    },
  ],
};

export function filterCharacters(
  members: CastMember[],
  category: CharacterCategory,
  searchQuery: string
): CastMember[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return members.filter((member) => {
    const matchesCategory = category === 'all' || member.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      member.characterName.toLowerCase().includes(normalizedQuery) ||
      member.memberName.toLowerCase().includes(normalizedQuery) ||
      member.role.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function getStageIndex(stageId: StageId): number {
  return PRODUCTION_STAGES.findIndex((stage) => stage.id === stageId);
}

export function getAdjacentStage(
  stageId: StageId,
  direction: 'prev' | 'next'
): ProductionStage | null {
  const index = getStageIndex(stageId);
  if (index === -1) return null;
  const targetIndex = direction === 'next' ? index + 1 : index - 1;
  return PRODUCTION_STAGES[targetIndex] ?? null;
}

export function getNextStoryBeatIndex(currentIndex: number, totalBeats = 3): number {
  if (totalBeats <= 0) return 0;
  return (currentIndex + 1) % totalBeats;
}

export interface CharacterJourneySnapshot {
  overallArc: string;
  currentAct: string;
  stepLabel: string;
  progressionStage: 'Opening Tension' | 'Rising Reckoning' | 'Final Transformation';
  internalShift: string;
}

const PROGRESSION_STAGES: readonly [
  'Opening Tension',
  'Rising Reckoning',
  'Final Transformation',
] = ['Opening Tension', 'Rising Reckoning', 'Final Transformation'];

export function getCharacterJourneySummary(
  member: CastMember,
  beatIndex: number
): CharacterJourneySnapshot {
  const safeIndex =
    beatIndex >= 0 && beatIndex < member.storyBeats.length ? beatIndex : 0;
  const currentBeat = member.storyBeats[safeIndex] ?? member.storyBeats[0];
  const progressionStage =
    PROGRESSION_STAGES[safeIndex] ?? 'Opening Tension';

  return {
    overallArc: member.dramaticArc,
    currentAct: currentBeat.act,
    stepLabel: `${currentBeat.act} · ${progressionStage}`,
    progressionStage,
    internalShift: currentBeat.internalShift,
  };
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif)$/i;
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export function validateImageFile(fileInfo: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  if (fileInfo.size <= 0) {
    return { valid: false, error: 'The selected file is empty. Please choose a valid image.' };
  }
  if (fileInfo.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'Image exceeds the 15 MB limit. Please choose a smaller file.',
    };
  }
  const hasValidMime =
    fileInfo.type !== '' && ALLOWED_IMAGE_MIME_TYPES.has(fileInfo.type.toLowerCase());
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.test(fileInfo.name);
  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: 'Please upload a JPG, PNG, WebP, GIF, or AVIF image file.',
    };
  }
  return { valid: true };
}
