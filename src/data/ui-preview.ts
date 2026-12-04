/**
 * Temporary UI preview data.
 *
 * This file is deliberately separate from the formal YAML content pipeline. It
 * exists only so the redesigned static UI can be reviewed before the editorial
 * content is imported. Do not treat these records as published poem content.
 */

export interface PreviewPoem {
  readonly number: number;
  readonly slug: string;
  readonly titleEn: string;
  readonly titleZh: string;
  readonly poet: string;
  readonly level: 1 | 2 | 3 | 4;
}

export interface PreviewMethodSection {
  readonly id: 'line' | 'image' | 'parallelism' | 'sound' | 'allusion';
  readonly heading: string;
  readonly thesis: string;
  readonly misreading: string;
  readonly body: readonly string[];
  readonly sample: {
    readonly zh: readonly string[];
    readonly en: readonly string[];
  };
  readonly takeaway: string;
}

export const previewPoems: readonly PreviewPoem[] = [
  { number: 1, slug: 'jing-ye-si', titleEn: 'Quiet Night Thoughts', titleZh: '静夜思', poet: 'Li Bai', level: 1 },
  { number: 2, slug: 'deng-guan-que-lou', titleEn: 'On the Stork Tower', titleZh: '登鹳雀楼', poet: 'Wang Zhihuan', level: 1 },
  { number: 3, slug: 'lu-zhai', titleEn: 'Deer Enclosure', titleZh: '鹿柴', poet: 'Wang Wei', level: 1 },
  { number: 4, slug: 'min-nong-qi-er', titleEn: 'Pity the Farmers (II)', titleZh: '悯农（其二）', poet: 'Li Shen', level: 1 },
  { number: 5, slug: 'su-jian-de-jiang', titleEn: 'Mooring on the Jiande River', titleZh: '宿建德江', poet: 'Meng Haoran', level: 1 },
  { number: 6, slug: 'jiang-xue', titleEn: 'River Snow', titleZh: '江雪', poet: 'Liu Zongyuan', level: 2 },
  { number: 7, slug: 'hui-xiang-ou-shu', titleEn: 'Written on Returning Home', titleZh: '回乡偶书', poet: 'He Zhizhang', level: 2 },
  { number: 8, slug: 'zao-fa-bai-di-cheng', titleEn: 'Leaving Baidi at Dawn', titleZh: '早发白帝城', poet: 'Li Bai', level: 2 },
  { number: 9, slug: 'ru-meng-ling-zuo-ye-yu-shu-feng-zhou', titleEn: "Ru Meng Ling: Last Night's Sparse Rain and Sudden Wind", titleZh: '如梦令·昨夜雨疏风骤', poet: 'Li Qingzhao', level: 2 },
  { number: 10, slug: 'chun-ye-xi-yu', titleEn: 'Happy Rain on a Spring Night', titleZh: '春夜喜雨', poet: 'Du Fu', level: 2 },
  { number: 11, slug: 'song-yuan-er-shi-an-xi', titleEn: 'Seeing Off Yuan Er on His Way to Anxi', titleZh: '送元二使安西', poet: 'Wang Wei', level: 2 },
  { number: 12, slug: 'ding-feng-bo-mo-ting-chuan-lin-da-ye-sheng', titleEn: "Ding Feng Bo: Don't Listen to the Rain Beating the Leaves", titleZh: '定风波·莫听穿林打叶声', poet: 'Su Shi', level: 2 },
  { number: 13, slug: 'deng-you-zhou-tai-ge', titleEn: 'Song on Climbing the Youzhou Tower', titleZh: '登幽州台歌', poet: "Chen Zi'ang", level: 3 },
  { number: 14, slug: 'huang-he-lou', titleEn: 'Yellow Crane Tower', titleZh: '黄鹤楼', poet: 'Cui Hao', level: 3 },
  { number: 15, slug: 'chu-sai-qi-yi', titleEn: 'Beyond the Frontier (I)', titleZh: '出塞（其一）', poet: 'Wang Changling', level: 3 },
  { number: 16, slug: 'yu-mei-ren-chun-hua-qiu-yue-he-shi-liao', titleEn: 'Yu Mei Ren: Spring Flowers, Autumn Moon — When Will They End?', titleZh: '虞美人·春花秋月何时了', poet: 'Li Yu', level: 3 },
  { number: 17, slug: 'qing-yu-an-yuan-xi', titleEn: 'Qing Yu An: The Lantern Festival', titleZh: '青玉案·元夕', poet: 'Xin Qiji', level: 3 },
  { number: 18, slug: 'deng-gao', titleEn: 'Climbing High', titleZh: '登高', poet: 'Du Fu', level: 3 },
  { number: 19, slug: 'sheng-sheng-man-xun-xun-mi-mi', titleEn: 'Sheng Sheng Man: Searching, Searching', titleZh: '声声慢·寻寻觅觅', poet: 'Li Qingzhao', level: 3 },
  { number: 20, slug: 'jin-se', titleEn: 'The Jeweled Zither', titleZh: '锦瑟', poet: 'Li Shangyin', level: 4 },
] as const;

export const previewUi = {
  brand: {
    name: 'Shiyun',
    glyph: '诗韵',
    homeLabel: 'Shiyun home',
    tagline: 'Chinese Poems, Line by Line',
    lockup: 'Shiyun · Chinese Poems, Line by Line',
  },
  nav: {
    label: 'Primary',
    home: 'Home',
    poems: 'Poems',
    poets: 'Poets',
    howToRead: 'How to read',
  },
  skipLink: 'Skip to content',
  previewNotice: 'UI preview · editorial content pending',
  home: {
    eyebrow: 'Classical Chinese poetry, line by line',
    title: 'Read a Chinese poem the way a Chinese reader does: one line, then the next.',
    subtitle: 'Twenty classical Chinese poems, with pinyin and plain English — line by line.',
    methodLink: 'New to this? Read how a Chinese poem works first',
    startHere: 'START HERE',
    allPoems: 'All 20 poems — Levels 1 to 4',
    allPoemsNote: 'The other fifteen',
  },
  levels: {
    1: { title: 'Level 1', note: 'Five poems · twenty characters each' },
    2: { title: 'Level 2', note: 'Seven poems · longer forms enter' },
    3: { title: 'Level 3', note: 'Seven poems · allusion and history' },
    4: { title: 'Level 4', note: 'One poem · where these twenty end' },
  },
  poems: {
    title: 'All 20 Poems',
    description: 'A learning sequence in four levels, from twenty-character quatrains to the allusive density of late Tang poetry.',
  },
  poets: {
    title: 'Poets',
    description: 'The poets behind the collection, grouped by the historical worlds they wrote from.',
    previewNote: 'Poet biographies will be added with the formal content import.',
    poemSingular: 'poem',
    poemPlural: 'poems',
    levelLabel: 'Level',
    viewPoems: 'View poems',
  },
  method: {
    title: 'How to Read a Chinese Poem',
    intro: 'You may know every word on the page and still not know what the poem is doing. This page introduces five things to notice before you look up a single character: how a line carries meaning, how images sit together, how parallelism creates balance, how sound shapes feeling, and how a poem can speak through an earlier story.',
    tocTitle: 'On this page',
    primary: 'Read the first poem — Quiet Night Thoughts',
    secondary: 'Or browse all 20 poems',
    sections: [
      {
        id: 'line',
        heading: 'A Line Is Not a Sentence',
        thesis: 'One line is one beat, not a clause — the subject often stays outside the sentence.',
        misreading: 'You may look for a subject at the start of each line. There usually isn’t one.',
        body: [
          'Classical Chinese poetry often leaves the subject, tense, and connecting words unstated. The reader supplies them without needing to say them aloud.',
          'In Quiet Night Thoughts, the actions of raising the head and lowering it carry the movement of the poem. The person is present, but never named.',
        ],
        sample: {
          zh: ['举头望明月', '低头思故乡'],
          en: ['I raise my head and look at the bright moon', 'I lower my head and think of home'],
        },
        takeaway: 'Ask who performs the action, then allow the poem to leave the answer unstated.',
      },
      {
        id: 'image',
        heading: 'Two Pictures, No Explanation',
        thesis: 'Images sit side by side; the relation is felt rather than explained.',
        misreading: 'You may wait for a sentence that tells you what to feel. It will not arrive.',
        body: [
          'A poem can place two concrete images next to each other without adding because, and then, or therefore.',
          'The willow is a sign of parting. Its presence changes the scene without the poem needing to announce the emotion.',
        ],
        sample: {
          zh: ['渭城朝雨浥轻尘', '客舍青青柳色新'],
          en: ['Morning rain dampens the light dust in Weicheng', 'The willows are fresh and green around the inn'],
        },
        takeaway: 'Read adjacent lines as two pictures and ask what appears only when they are placed together.',
      },
      {
        id: 'parallelism',
        heading: 'The World Folded in Half',
        thesis: 'Parallelism sets the world into two halves that answer each other.',
        misreading: 'You may read a paired couplet as one long sentence with a pause in the middle.',
        body: [
          'In regulated verse, paired lines often match word for word: quantity with quantity, image with image, direction with direction.',
          'The symmetry is not decoration. It lets two different motions balance against each other inside the same structure.',
        ],
        sample: {
          zh: ['无边落木萧萧下', '不尽长江滚滚来'],
          en: ['Falling leaves rustle down without end', 'The endless river comes rolling on'],
        },
        takeaway: 'Align the positions first, then compare the two directions created by the matched words.',
      },
      {
        id: 'sound',
        heading: 'The Sound Does the Crying',
        thesis: 'Rhyme, repeated characters, and pacing make part of the meaning audible.',
        misreading: 'You may treat the opening repetition as emphasis added several times.',
        body: [
          'Repeated characters do not simply repeat a meaning. Their sounds repeat the sensation the poem is trying to place in the body.',
          'A ci song-form poem follows a musical pattern rather than a fixed line count, which is why its lines can be long and short.',
        ],
        sample: {
          zh: ['寻寻觅觅', '冷冷清清', '凄凄惨惨戚戚'],
          en: ['Searching, searching', 'Cold and quiet', 'Grieving, grieving, grieving'],
        },
        takeaway: 'Say the repeated characters aloud, then count the pauses inside each line.',
      },
      {
        id: 'allusion',
        heading: 'Poets Writing to Other Poets',
        thesis: 'An allusion lets an earlier story become part of the poem’s vocabulary.',
        misreading: 'You may think the poem is only describing a butterfly and a cuckoo.',
        body: [
          'An allusion can carry a whole earlier story into a single line. The surface image remains visible, but its history enters with it.',
          'The Jeweled Zither is allusive enough that even experienced readers disagree about its references. That uncertainty is part of the poem, not a failure to read it correctly.',
        ],
        sample: {
          zh: ['庄生晓梦迷蝴蝶', '望帝春心托杜鹃'],
          en: ['At dawn Zhuangzi dreams he is a butterfly', 'Emperor Wang’s spring heart is entrusted to the cuckoo'],
        },
        takeaway: 'When a proper name stops you, treat it as a clue about whom the poet is addressing.',
      },
    ] satisfies readonly PreviewMethodSection[],
  },
  notFound: {
    eyebrow: '404',
    title: 'This page is not in the collection.',
    description: 'The link may be old, or the poem may not be published yet.',
    homeLink: 'Return to Shiyun',
    poemsLink: 'Browse all poems',
  },
  footer: {
    licenseBefore: 'Poems in the public domain. Translations and notes © 2026 Shiyun contributors, ',
    licenseLink: 'CC BY-SA 4.0',
    licenseAfter: '. Typefaces: Noto Serif SC, Source Serif 4 (',
    oflLink: 'SIL OFL 1.1',
    licenseEnd: ').',
  },
} as const;
