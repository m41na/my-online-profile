import { renderToString } from 'preact-render-to-string';
import type { Target } from '../content/load';
import { getContent } from '../content/load';
import { Layout } from '../components/Layout';
import {
  HomePage,
  WorkIndexPage,
  CaseStudyPage,
  BlogIndexPage,
  BlogPostPage,
  NotFoundPage,
} from '../components/pages';

export interface AssetInfo {
  mode: 'dev' | 'build';
  cssHref?: string;
  jsSrc?: string;
}

export interface RenderResult {
  html: string;
  status: number;
  canonicalPath: string;
  indexable: boolean;
}

interface MatchedRoute {
  node: preact.VNode;
  title: string;
  description: string;
  canonicalPath: string;
  status: number;
  indexable: boolean;
  pageType?: 'home' | 'case' | 'post';
}

function matchRoute(rawPath: string, target: Target): MatchedRoute {
  const content = getContent(target);
  const { profile } = content;
  const isBusiness = target === 'business';

  const clean = rawPath.split('?')[0].replace(/\/index\.html$/, '/');
  const path = clean === '/' || clean.endsWith('/') || clean.endsWith('.html')
    ? clean
    : `${clean}/`;
  const norm = path === '/404.html' ? '/404.html' : path.replace(/\/+$/, '') || '/';

  const homeTitle = isBusiness
    ? `${profile.legalName} — Platform Migration, Modernization & JVM AI`
    : `${profile.principal} — Senior Principal Architect | Kerbdrop`;

  if (norm === '/') {
    return {
      node: <HomePage content={content} />,
      title: homeTitle,
      description: profile.positioning,
      canonicalPath: '/',
      status: 200,
      indexable: true,
      pageType: 'home',
    };
  }

  if (norm === '/work') {
    return {
      node: <WorkIndexPage content={content} />,
      title: `Case Studies — ${profile.legalName}`,
      description: 'Selected platform migration, legacy modernization, event-driven data, and JVM AI case studies.',
      canonicalPath: '/work/',
      status: 200,
      indexable: true,
    };
  }

  if (norm.startsWith('/work/')) {
    const id = norm.slice('/work/'.length);
    const study = content.casework.find((s) => s.id === id);
    if (study) {
      return {
        node: <CaseStudyPage content={content} study={study} />,
        title: `${study.data.title} — ${profile.legalName}`,
        description: study.data.hook,
        canonicalPath: `/work/${study.id}/`,
        status: 200,
        indexable: true,
        pageType: 'case',
      };
    }
  }

  if (!isBusiness && norm === '/blog') {
    return {
      node: <BlogIndexPage content={content} />,
      title: `Writing — ${profile.principal}`,
      description: profile.writing.subtitle,
      canonicalPath: '/blog/',
      status: 200,
      indexable: true,
    };
  }

  if (!isBusiness && norm.startsWith('/blog/')) {
    const id = norm.slice('/blog/'.length);
    const post = content.posts.find((p) => p.id === id);
    if (post) {
      return {
        node: <BlogPostPage content={content} post={post} />,
        title: `${post.data.title} — ${profile.principal}`,
        description: post.data.description || post.data.title,
        canonicalPath: `/blog/${post.id}/`,
        status: 200,
        indexable: true,
        pageType: 'post',
      };
    }
  }

  return {
    node: <NotFoundPage content={content} />,
    title: `Page not found — ${profile.legalName}`,
    description: 'The requested page could not be found.',
    canonicalPath: '/404.html',
    status: 404,
    indexable: false,
  };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function listStaticPaths(target: Target): string[] {
  const content = getContent(target);
  const paths = ['/', '/work/'];
  for (const s of content.casework) paths.push(`/work/${s.id}/`);
  if (target === 'personal') {
    paths.push('/blog/');
    for (const p of content.posts) paths.push(`/blog/${p.id}/`);
  }
  return paths;
}

export function renderRoute(pathname: string, target: Target, assets: AssetInfo): RenderResult {
  const content = getContent(target);
  const { profile } = content;
  const m = matchRoute(pathname, target);

  const body = renderToString(
    <Layout profile={profile} target={target} currentPath={m.canonicalPath}>
      {m.node}
    </Layout>
  );

  const canonicalUrl = `${profile.domain}${m.canonicalPath}`;
  const ogImage = `${profile.domain}${target === 'business' ? '/og-image.png' : '/og-image-personal.png'}`;
  const assetTags =
    assets.mode === 'dev'
      ? '<script type="module" src="/src/client.ts"></script>'
      : `<link rel="stylesheet" href="${assets.cssHref}" />\n    <script type="module" src="${assets.jsSrc}" defer></script>`;

  const jsonLd =
    m.pageType === 'home' && target === 'business'
      ? `<script type="application/ld+json">${JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ProfessionalService',
          name: profile.legalName,
          url: profile.domain,
          description: profile.positioning,
          email: profile.email,
          telephone: profile.phone,
          address: { '@type': 'PostalAddress', addressLocality: 'Sheboygan', addressRegion: 'WI', addressCountry: 'US' },
          founder: { '@type': 'Person', name: profile.principal, jobTitle: profile.principalTitle },
          sameAs: ['https://www.linkedin.com/in/stephenmainalink'],
        }).replace(/</g, '\\u003c')}</script>`
      : '';

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(m.title)}</title>
    <meta name="description" content="${escapeHtml(m.description)}" />
    ${m.indexable ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />` : '<meta name="robots" content="noindex" />'}
    <meta property="og:type" content="${m.pageType === 'post' ? 'article' : 'website'}" />
    <meta property="og:title" content="${escapeHtml(m.title)}" />
    <meta property="og:description" content="${escapeHtml(m.description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:site_name" content="${escapeHtml(profile.legalName)}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(m.title)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${ogImage}" />
    <meta name="theme-color" content="#0B1220" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    ${assetTags}
    ${jsonLd}
  </head>
  <body>
    ${body}
  </body>
</html>`;

  return {
    html,
    status: m.status,
    canonicalPath: m.canonicalPath,
    indexable: m.indexable,
  };
}
