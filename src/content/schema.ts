import { z } from 'zod';

const nonEmptyString = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const poemLineSchema = z.object({
  text: nonEmptyString,
  pinyin: z.array(nonEmptyString),
});

export const poemSectionSchema = z.object({
  label: nonEmptyString.optional(),
  lines: z.array(poemLineSchema).min(1),
});

export const difficultySchema = z.object({
  allusions: z.number().int().min(0).max(3),
  rareChars: z.number().int().min(0).max(3),
  eraDistance: z.number().int().min(0).max(3),
  background: z.number().int().min(0).max(3),
});

export const poemSchema = z
  .object({
    slug,
    title: z.object({ zh: nonEmptyString, pinyin: nonEmptyString }),
    poet: slug,
    form: z.enum(['wujue', 'qijue', 'wulv', 'qilv', 'gushi', 'yuefu', 'ci']),
    ciPattern: slug.optional(),
    sections: z.array(poemSectionSchema).min(1),
    difficulty: difficultySchema,
    themes: z.array(slug).default([]),
    variants: z
      .array(
        z.object({
          line: z.number().int().min(0),
          chars: z.tuple([z.number().int().min(0), z.number().int().min(1)]).optional(),
          reading: nonEmptyString,
          note: nonEmptyString,
        }),
      )
      .optional(),
    audio: z
      .object({
        src: nonEmptyString,
        format: z.enum(['opus', 'm4a']),
        lineStarts: z.array(z.object({ line: z.number().int().min(0), ms: z.number().int().min(0) })),
      })
      .optional(),
  })
  .superRefine((poem, context) => {
    if (poem.form === 'ci' && !poem.ciPattern) {
      context.addIssue({
        code: 'custom',
        path: ['ciPattern'],
        message: 'form: ci 时必须提供 ciPattern',
      });
    }

    poem.sections.forEach((section, sectionIndex) => {
      section.lines.forEach((line, lineIndex) => {
        const characterCount = Array.from(line.text.replace(/[\p{P}\p{S}]/gu, '')).length;
        if (line.pinyin.length !== characterCount) {
          context.addIssue({
            code: 'custom',
            path: ['sections', sectionIndex, 'lines', lineIndex, 'pinyin'],
            message: `拼音数量 ${line.pinyin.length} 与去标点字数 ${characterCount} 不一致`,
          });
        }
      });
    });
  });

export const annotationSchema = z.object({
  anchor: z.object({
    line: z.number().int().min(0),
    chars: z.tuple([z.number().int().min(0), z.number().int().min(1)]).optional(),
  }),
  kind: z.enum(['gloss', 'reading', 'allusion', 'image']),
  text: nonEmptyString,
});

export const poemContentSchema = z.object({
  slug,
  title: nonEmptyString,
  translation: z.array(nonEmptyString).min(1),
  annotations: z.array(annotationSchema).default([]),
  context: nonEmptyString.optional(),
  furtherReading: z
    .array(z.object({ poem: slug, note: nonEmptyString.optional() }))
    .default([]),
  metaDescription: z.string().max(155).optional(),
});

export const poetSchema = z.object({
  slug,
  name: z.object({ zh: nonEmptyString, pinyin: nonEmptyString }),
  dynasty: nonEmptyString,
  dates: z
    .object({ birth: nonEmptyString.optional(), death: nonEmptyString.optional() })
    .optional(),
});

export const poetContentSchema = z
  .object({
    slug,
    summary: nonEmptyString,
  })
  .passthrough();

export const themeSchema = z.object({
  id: slug,
  zh: nonEmptyString,
  en: nonEmptyString,
});

export type Poem = z.infer<typeof poemSchema>;
export type PoemContent = z.infer<typeof poemContentSchema>;
export type Poet = z.infer<typeof poetSchema>;
export type PoetContent = z.infer<typeof poetContentSchema>;
export type Theme = z.infer<typeof themeSchema>;

export function flattenPoemLines(poem: Poem) {
  return poem.sections.flatMap((section) => section.lines);
}

export function getPoemLevel(poem: Poem): 1 | 2 | 3 | 4 | 5 {
  const score = Object.values(poem.difficulty).reduce((total, value) => total + value, 0);
  if (score <= 2) return 1;
  if (score <= 5) return 2;
  if (score <= 8) return 3;
  if (score <= 10) return 4;
  return 5;
}

export function validatePoemContent(poem: Poem, content: PoemContent): string[] {
  const errors: string[] = [];
  const lines = flattenPoemLines(poem);

  if (content.slug !== poem.slug) {
    errors.push(`讲解 slug ${content.slug} 与正本 slug ${poem.slug} 不一致`);
  }

  if (content.translation.length !== lines.length) {
    errors.push(
      `${poem.slug}: translation 行数 ${content.translation.length} 与原文行数 ${lines.length} 不一致`,
    );
  }

  content.annotations.forEach((annotation, index) => {
    const line = lines[annotation.anchor.line];
    if (!line) {
      errors.push(`${poem.slug}: annotations[${index}].anchor.line 越界`);
      return;
    }

    if (annotation.anchor.chars) {
      const [start, end] = annotation.anchor.chars;
      const characterCount = Array.from(line.text.replace(/[\p{P}\p{S}]/gu, '')).length;
      if (start >= end || end > characterCount) {
        errors.push(`${poem.slug}: annotations[${index}].anchor.chars 越界或区间无效`);
      }
    }
  });

  return errors;
}
