export interface ChapterTask {
  id: string;
  label: string;
  description: string;
}

export interface ChapterDefinition {
  chapter: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  tasks: ChapterTask[];
}

export const CHAPTERS: ChapterDefinition[] = [
  {
    chapter: 1,
    title: 'Chapter 1: Hands-On Community Labor',
    subtitle: 'Learn the streets and help local Yarville businesses.',
    tasks: [
      {
        id: 'ch1_townhall',
        label: "Visit Mayor Matt's House",
        description: 'Find Mayor Matt at his farmhouse (NW) and accept the missions.',
      },
      {
        id: 'ch1_mail',
        label: "Jairo's Mail Delivery",
        description: 'Talk to Jairo at the Post Office and deliver 10 letters in random order (+$200).',
      },
      {
        id: 'ch1_coffee',
        label: 'Will Needs Coffee',
        description: 'Harvest 20 coffee beans at the Rural Coffee Field (north) with your hoe and bring them to Will.',
      },
      {
        id: 'ch1_cafe_clean',
        label: 'Clean Café Tables',
        description: "Inside Will's Coffee Shop, walk to the 4 dirty tables and clean them with Space.",
      },
      {
        id: 'ch1_office',
        label: 'City Cyber Security',
        description: 'Visit Lucas at the Tech Center and program on 4 different days.',
      },
      {
        id: 'ch1_farm',
        label: "Mayor's Farm Chores",
        description: 'At the NW Farmstead: collect eggs (on 3 different days) and milk cows (on 3 different days).',
      },
      {
        id: 'ch1_friends',
        label: 'Make Friends in Yarville',
        description: 'Click on residents and use Talk or Give Gift 10 times.',
      },
    ],
  },
  {
    chapter: 2,
    title: 'Chapter 2: Civic Administration & Tourism',
    subtitle: 'Balance town budgets and welcome visitors.',
    tasks: [
      {
        id: 'ch2_trivia',
        label: 'Guide City Tourists',
        description: 'Answer a Tourist trivia question about Yarville.',
      },
      {
        id: 'ch2_lore',
        label: 'Read Town History',
        description: 'Inspect a historical plaque or poster in Yarville.',
      },
    ],
  },
  {
    chapter: 3,
    title: 'Chapter 3: Expansion, Farmland & Leisure',
    subtitle: 'Slow down, fish by Mirror Lake, and visit the outskirts.',
    tasks: [
      {
        id: 'ch3_fishing',
        label: 'Mirror Lake Fishing',
        description: 'Catch a fish at the Park Lake dock.',
      },
      {
        id: 'ch3_farm',
        label: 'Outskirts Farm Chores',
        description: 'Help Matt & Well prep their retirement farm.',
      },
    ],
  },
  {
    chapter: 4,
    title: 'Chapter 4: The Mayoral Succession',
    subtitle: 'Celebrate with Yarville and accept the Mayoral Sash.',
    tasks: [
      {
        id: 'ch4_inauguration',
        label: 'Mayoral Inauguration',
        description: 'Speak with Mayor Matt to complete your succession!',
      },
    ],
  },
];
