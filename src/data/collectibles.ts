export interface TownCollectible {
  id: string;
  kind: 'poster' | 'plaque';
  title: string;
  gx: number;
  gy: number;
  loreText: string;
}

export const TOWN_COLLECTIBLES: TownCollectible[] = [
  {
    id: 'lore_mirror_lake',
    kind: 'plaque',
    title: 'Mirror Lake Memorial Plaque',
    gx: 73.5,
    gy: 44.5,
    loreText:
      'Mirror Lake was named by Yarville founders in 1894 for its calm, glass-like reflection of the autumn sky.',
  },
  {
    id: 'lore_library_flyer',
    kind: 'poster',
    title: 'Library Heritage Poster',
    gx: 25.5,
    gy: 31.5,
    loreText:
      'The Town Library preserves Yarville’s earliest town charters, civic maps, and community photographs.',
  },
  {
    id: 'lore_festival_flyer',
    kind: 'poster',
    title: 'Mayoral Succession Flyer',
    gx: 14.5,
    gy: 31.5,
    loreText:
      'Notice: Mayor Matt and First Lady Well are retiring to their quiet outskirts farm at the end of the season!',
  },
];
