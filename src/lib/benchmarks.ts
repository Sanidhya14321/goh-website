import { z } from 'zod';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z\d]+(?:-[a-z\d]+)*$/);
const positive = z.number().int().positive();
const number = z.number().nonnegative();
const decimals = z.number().int().min(0).max(2);
const cell = z.union([text, number]);
const source = z.object({
  label: text,
  url: z.url().refine((value) => /^https:\/\/github\.com\/Sanidhya14321\/goh\/(?:blob|tree)\/(?:v\d+\.\d+\.\d+[-\w.]*|[a-f0-9]{40})\//.test(value)),
}).strict();

const measurements = z.object({
  kind: z.literal('live-efficiency'),
  columnLabels: z.array(text).min(2),
  rows: z.array(z.array(cell)).min(1),
  charts: z.array(z.object({
    title: text, unit: text, row: z.number().int().nonnegative(),
    columns: z.array(positive).min(2), decimals,
  }).strict()).optional(),
}).superRefine(({ columnLabels, rows, charts }, ctx) => {
  rows.forEach((row, index) => {
    if (row.length !== columnLabels.length || typeof row[0] !== 'string') {
      ctx.addIssue({ code: 'custom', path: ['rows', index], message: 'Expected a row label and one cell per column' });
    }
  });
  charts?.forEach((chart, index) => {
    if (new Set(chart.columns).size !== chart.columns.length || chart.columns.some((column) => typeof rows[chart.row]?.[column] !== 'number')) {
      ctx.addIssue({ code: 'custom', path: ['charts', index], message: 'Each chart requires distinct numeric cells from the same table row' });
    }
  });
});

const sectionSchema = z.object({
  id: slug,
  title: text,
  description: text,
  methodology: text,
  note: text.optional(),
  sources: z.array(source).min(1),
  result: measurements,
}).strict();

const benchmarkSchema = z.object({
  schemaVersion: z.literal(1),
  id: slug,
  title: text,
  published: z.iso.date(),
  sections: z.array(sectionSchema).min(1),
}).strict()
  .refine(({ sections }) => new Set(sections.map(({ id }) => id)).size === sections.length, 'Section IDs must be unique');

export type BenchmarkSet = z.infer<typeof benchmarkSchema>;
export type BenchmarkSection = z.infer<typeof sectionSchema>;

export function readBenchmarkSets(files: Record<string, unknown>): BenchmarkSet[] {
  const sets = Object.entries(files).map(([file, data]) => {
    const result = benchmarkSchema.safeParse(data);
    if (!result.success) throw new Error(`Invalid benchmark set ${file}: ${result.error.message}`);
    if (!file.endsWith(`/${result.data.id}.json`)) throw new Error(`Benchmark ID must match its filename: ${file}`);
    return result.data;
  });
  if (!sets.length || sets.length !== new Set(sets.map(({ id }) => id)).size) {
    throw new Error('Expected at least one benchmark set and unique set IDs');
  }
  return sets.sort((a, b) => b.published.localeCompare(a.published) || a.id.localeCompare(b.id));
}

const score = z.number().min(0).max(100);
const paperSchema = z.object({
  source: z.url(),
  table: z.url(),
  published: z.iso.date(),
  tasks: positive,
  agents: z.array(z.object({ name: text, version: text }).strict()).min(2),
  models: z.array(z.object({ name: text, scores: z.array(score) }).strict()).min(1),
  goharness: z.object({ model: text, score, tasks: positive }).strict(),
}).strict().refine(({ agents, models }) => models.every(({ scores }) => scores.length === agents.length), 'Expected one score per agent');

export const readPaper = (data: unknown) => paperSchema.parse(data);
