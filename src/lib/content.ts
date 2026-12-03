import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import {
  poemContentSchema,
  poemSchema,
  poetContentSchema,
  poetSchema,
  themeSchema,
  validatePoemContent,
  type Poem,
  type PoemContent,
  type Poet,
  type PoetContent,
  type Theme,
} from '../content/schema';

export interface SiteContent {
  readonly poems: readonly Poem[];
  readonly poemContent: Readonly<Record<string, Readonly<Record<string, PoemContent>>>>;
  readonly poets: readonly Poet[];
  readonly poetContent: Readonly<Record<string, Readonly<Record<string, PoetContent>>>>;
  readonly themes: readonly Theme[];
  readonly ui: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly terms: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}

function yamlFiles(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.yaml'))
    .map((entry) => resolve(directory, entry.name))
    .sort((a, b) => a.localeCompare(b));
}

function readYaml(path: string): unknown {
  try {
    return parse(readFileSync(path, 'utf8'));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`无法解析 YAML：${path}\n${message}`);
  }
}

function parseWithSchema<T>(schema: { parse: (value: unknown) => T }, path: string): T {
  try {
    return schema.parse(readYaml(path));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`内容校验失败：${path}\n${message}`);
  }
}

function localeDirectories(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

function loadLocalized<T>(
  root: string,
  directory: string,
  schema: { parse: (value: unknown) => T },
): Record<string, Record<string, T>> {
  const result: Record<string, Record<string, T>> = {};

  for (const locale of localeDirectories(resolve(root, directory))) {
    const localeRoot = resolve(root, directory, locale);
    result[locale] = {};
    for (const path of yamlFiles(localeRoot)) {
      const value = parseWithSchema(schema, path);
      const fileSlug = path.slice(localeRoot.length + 1, -'.yaml'.length);
      const valueSlug = (value as { slug?: unknown }).slug;
      if (valueSlug !== fileSlug) {
        throw new Error(`slug 与文件名不一致：${path}（文件 ${fileSlug}，内容 ${String(valueSlug)}）`);
      }
      result[locale][fileSlug] = value;
    }
  }

  return result;
}

function loadYamlRecordDirectory(root: string, directory: string) {
  const result: Record<string, Record<string, unknown>> = {};
  for (const locale of localeDirectories(resolve(root, directory))) {
    const localeRoot = resolve(root, directory, locale);
    result[locale] = {};
    for (const path of yamlFiles(localeRoot)) {
      const value = readYaml(path);
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new Error(`YAML 必须是键值对象：${path}`);
      }
      result[locale][path.slice(localeRoot.length + 1, -'.yaml'.length)] = value as Record<
        string,
        unknown
      >;
    }
  }
  return result;
}

export function loadContent(root = process.cwd()): SiteContent {
  const poems: Poem[] = [];
  for (const path of yamlFiles(resolve(root, 'src/content/poems'))) {
    const poem = parseWithSchema(poemSchema, path);
    const fileSlug = path.slice(resolve(root, 'src/content/poems').length + 1, -'.yaml'.length);
    if (poem.slug !== fileSlug) {
      throw new Error(`slug 与文件名不一致：${path}（文件 ${fileSlug}，内容 ${poem.slug}）`);
    }
    poems.push(poem);
  }

  const poets: Poet[] = [];
  for (const path of yamlFiles(resolve(root, 'src/content/poets'))) {
    const poet = parseWithSchema(poetSchema, path);
    const fileSlug = path.slice(resolve(root, 'src/content/poets').length + 1, -'.yaml'.length);
    if (poet.slug !== fileSlug) {
      throw new Error(`slug 与文件名不一致：${path}（文件 ${fileSlug}，内容 ${poet.slug}）`);
    }
    poets.push(poet);
  }

  const poemContent = loadLocalized<PoemContent>(root, 'src/content/poem-content', poemContentSchema);
  const poetContent = loadLocalized<PoetContent>(root, 'src/content/poet-content', poetContentSchema);
  const themesPath = resolve(root, 'src/data/themes.yaml');
  const themes = existsSync(themesPath)
    ? zArray(themeSchema).parse(readYaml(themesPath))
    : [];

  const poetSlugs = new Set(poets.map((poet) => poet.slug));
  for (const poem of poems) {
    if (!poetSlugs.has(poem.poet)) {
      throw new Error(`${poem.slug}: 引用不存在的诗人 ${poem.poet}`);
    }
    const english = poemContent.en?.[poem.slug];
    if (!english) {
      throw new Error(`${poem.slug}: 缺少必需的 en 讲解文件`);
    }
    const errors = validatePoemContent(poem, english);
    if (errors.length > 0) {
      throw new Error(errors.join('\n'));
    }
  }

  for (const [locale, entries] of Object.entries(poemContent)) {
    for (const [poemSlug, content] of Object.entries(entries)) {
      const poem = poems.find((candidate) => candidate.slug === poemSlug);
      if (!poem) {
        throw new Error(`${locale}/${poemSlug}: 悬空讲解，没有对应正本`);
      }
      const errors = validatePoemContent(poem, content);
      if (errors.length > 0) {
        throw new Error(errors.join('\n'));
      }
    }
  }

  return {
    poems,
    poemContent,
    poets,
    poetContent,
    themes,
    ui: loadYamlRecordDirectory(root, 'src/i18n/ui'),
    terms: loadYamlRecordDirectory(root, 'src/i18n/terms'),
  };
}

function zArray<T>(schema: { parse: (value: unknown) => T }) {
  return {
    parse(value: unknown): T[] {
      if (!Array.isArray(value)) throw new Error('主题词表必须是数组');
      return value.map((entry) => schema.parse(entry));
    },
  };
}
