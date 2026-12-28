import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import matter from 'gray-matter';
import yaml from 'js-yaml';
import { z } from 'zod';
import { md } from './markdown';

export type Target = 'business' | 'personal';

const linkSchema = z.object({ label: z.string(), url: z.string() });
const ctaSchema = z.object({ label: z.string(), href: z.string() });
const sectionCopySchema = z.object({ eyebrow: z.string(), heading: z.string(), lead: z.string().optional() });
const sectionCopyDefaults = {
  services: { eyebrow: 'Capabilities', heading: 'Four practices. Proven at enterprise scale.', lead: 'Each capability is backed by a delivered production system, not a slide deck.' },
  casework: { eyebrow: 'Case studies', heading: 'Selected engagements and outcomes.', lead: 'The constraint, the architecture built under it, and what shipped.' },
  why: { eyebrow: 'Why Kerbdrop', heading: 'Why clients choose Kerbdrop.' },
  engagements: { eyebrow: 'Track record', heading: 'Enterprise engagements since 2013.', lead: 'Long-running delivery relationships across financial services, healthcare, retail, and enterprise software.' },
  credentials: { eyebrow: 'Credentials', heading: 'Education and certifications.' },
};

const specializationSchema = z.object({
  title: z.string(),
  detail: z.string(),
  client: z.string(),
  caseStudy: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

const differentiatorSchema = z.object({
  title: z.string(),
  body: z.string(),
});

const profileDataSchema = z.object({
  brand: z.string(),
  name: z.string(),
  legalName: z.string(),
  principal: z.string(),
  principalTitle: z.string(),
  domain: z.string(),
  location: z.string(),
  foundedYear: z.string(),
  email: z.string(),
  phone: z.string().optional(),
  engagementModel: z.string(),
  positioning: z.string(),
  links: z.array(linkSchema).default([]),
  hero: z.object({
    eyebrow: z.string(),
    title: z.string(),
    subtitle: z.string(),
    primaryCta: ctaSchema,
    secondaryCta: ctaSchema.optional(),
  }),
  proof: z.array(z.object({ value: z.string(), label: z.string() })),
  thesis: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    lead: z.string(),
    milestones: z.array(z.object({ era: z.string(), title: z.string(), body: z.string() })),
    closing: z.string(),
  }),
  specializations: z.array(specializationSchema),
  differentiators: z.array(differentiatorSchema),
  engagements: z.array(z.object({ org: z.string(), note: z.string(), years: z.string() })),
  credentials: z.object({
    education: z.array(z.string()),
    certifications: z.array(z.string()),
    yearsExperience: z.string(),
  }).optional(),
  contact: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    body: z.string(),
  }),
  writing: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    subtitle: z.string(),
  }),
  sectionCopy: z.object({
    services: sectionCopySchema.default(sectionCopyDefaults.services),
    casework: sectionCopySchema.default(sectionCopyDefaults.casework),
    why: sectionCopySchema.default(sectionCopyDefaults.why),
    engagements: sectionCopySchema.default(sectionCopyDefaults.engagements),
    credentials: sectionCopySchema.default(sectionCopyDefaults.credentials),
  }).default({} as never),
  sections: z.array(z.string()),
});

export type Profile = z.infer<typeof profileDataSchema>;

const caseFrontmatterSchema = z.object({
  title: z.string(),
  hook: z.string(),
  sector: z.string(),
  client: z.string().optional(),
  stack: z.array(z.string()).default([]),
  duration: z.string().optional(),
  teamSize: z.number().optional(),
  role: z.string().optional(),
  outcome: z.string().optional(),
  order: z.number(),
  status: z.enum(['live', 'draft']).default('live'),
});

export interface CaseStudy {
  id: string;
  data: z.infer<typeof caseFrontmatterSchema>;
  html: string;
}

const postFrontmatterSchema = z.object({
  title: z.string(),
  description: z.string().default(''),
  date: z.union([z.string(), z.date()]).transform((v) =>
    v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10)
  ),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

export interface BlogPost {
  id: string;
  data: z.infer<typeof postFrontmatterSchema>;
  html: string;
  readingMinutes: number;
}

export function formatDate(iso: string, long = false): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: long ? 'long' : 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return (override === undefined ? base : override) as T;
  }
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    out[k] = k in out ? deepMerge(out[k], v) : v;
  }
  return out as T;
}

export interface SiteContent {
  target: Target;
  profile: Profile;
  casework: CaseStudy[];
  posts: BlogPost[];
}

function loadRawContent(target: Target): SiteContent {
  const root = process.cwd();
  const practicePath = join(root, 'src', 'data', 'practice.yaml');
  const raw = yaml.load(readFileSync(practicePath, 'utf8')) as Record<string, unknown>;
  if (!isPlainObject(raw.shared) || !isPlainObject(raw[target])) {
    throw new Error(`practice.yaml must define "shared:" and "${target}:" mappings.`);
  }
  const merged = deepMerge(raw.shared, raw[target]);
  const profileResult = profileDataSchema.safeParse(merged);
  if (!profileResult.success) {
    throw new Error(`Invalid practice.yaml for "${target}":\n${profileResult.error.toString()}`);
  }
  const profile = profileResult.data;
  profile.name = profile.name || profile.brand;

  const caseDir = join(root, 'src', 'content', 'casework');
  const casework: CaseStudy[] = [];
  for (const file of readdirSync(caseDir).filter((f) => f.endsWith('.md'))) {
    const parsed = matter(readFileSync(join(caseDir, file), 'utf8'));
    const result = caseFrontmatterSchema.safeParse(parsed.data);
    if (!result.success) {
      throw new Error(`Invalid frontmatter in ${file}:\n${result.error.toString()}`);
    }
    if (result.data.status !== 'live') continue;
    casework.push({
      id: basename(file, '.md'),
      data: result.data,
      html: md.render(parsed.content),
    });
  }
  casework.sort((a, b) => a.data.order - b.data.order);

  const posts: BlogPost[] = [];
  const blogDir = join(root, 'src', 'content', 'blog');
  if (existsSync(blogDir)) {
    for (const file of readdirSync(blogDir).filter((f) => f.endsWith('.md'))) {
      const parsed = matter(readFileSync(join(blogDir, file), 'utf8'));
      const result = postFrontmatterSchema.safeParse(parsed.data);
      if (!result.success) {
        throw new Error(`Invalid frontmatter in blog/${file}:\n${result.error.toString()}`);
      }
      if (result.data.draft) continue;
      const html = md.render(parsed.content);
      const words = parsed.content.split(/\s+/).length;
      posts.push({
        id: basename(file, '.md'),
        data: result.data,
        html,
        readingMinutes: Math.max(1, Math.round(words / 220)),
      });
    }
  }
  posts.sort((a, b) => b.data.date.localeCompare(a.data.date));

  return { target, profile, casework, posts };
}

let cached: { key: string; value: SiteContent } | null = null;

export function getContent(target: Target): SiteContent {
  const devStamp = (globalThis as Record<string, unknown>).__CONTENT_STAMP__ ?? 0;
  const key = `${target}:${devStamp}`;
  if (cached?.key === key) return cached.value;
  const value = loadRawContent(target);
  cached = { key, value };
  return value;
}
