import type { ComponentChildren } from 'preact';
import type { SiteContent, CaseStudy, BlogPost } from '../content/load';
import { formatDate } from '../content/load';
import { SECTION_COMPONENTS } from './sections';
import { CaseStudyRow } from './sections';
import { ContactSection } from './sections';
import { Icon } from './icons';

export function HomePage({ content }: { content: SiteContent }) {
  const { profile, target } = content;
  const isBusiness = target === 'business';
  return (
    <>
      {profile.sections.map((key) => {
        const Section = SECTION_COMPONENTS[key];
        if (!Section) {
          throw new Error(`Unknown section "${key}" in practice.yaml sections list.`);
        }
        return <Section key={key} content={content} profile={profile} isBusiness={isBusiness} />;
      })}
    </>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  children?: ComponentChildren;
}) {
  return (
    <section class="page-header">
      <div class="container">
        <p class="eyebrow"><span class="eyebrow-tick" aria-hidden="true" />{eyebrow}</p>
        <h1>{title}</h1>
        {lead && <p class="page-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function WorkIndexPage({ content }: { content: SiteContent }) {
  return (
    <>
      <PageHeader
        eyebrow="Case studies"
        title="Engagements, measured by what shipped."
        lead="Four production engagements across platform migration, mainframe decomposition, event-driven data, and JVM AI — with the role, scale, and outcome stated plainly."
      />
      <section class="section section-tint section-flush-top">
        <div class="container">
          <ol class="case-list">
            {content.casework.map((study, i) => (
              <CaseStudyRow study={study} index={i} key={study.id} />
            ))}
          </ol>
        </div>
      </section>
      <ContactSection content={content} profile={content.profile} isBusiness={content.target === 'business'} />
    </>
  );
}

export function CaseStudyPage({ content, study }: { content: SiteContent; study: CaseStudy }) {
  const d = study.data;
  const idx = content.casework.findIndex((s) => s.id === study.id);
  const next = content.casework[(idx + 1) % content.casework.length];
  const isBusiness = content.target === 'business';

  return (
    <>
      <article class="case-detail">
        <div class="container case-detail-container">
          <a href="/work/" class="back-link mono"><Icon name="arrowLeft" size={15} /> All case studies</a>

          <header class="case-detail-head">
            <div class="case-badges mono">
              <span class="badge-blue">{d.sector}</span>
              {d.client && <span class="badge-plain">{d.client}</span>}
            </div>
            <h1>{d.title}</h1>
            <p class="case-detail-hook">{d.hook}</p>
            {d.stack.length > 0 && (
              <ul class="tag-list" aria-label="Technology stack">
                {d.stack.map((t) => <li class="tag mono" key={t}>{t}</li>)}
              </ul>
            )}
          </header>

          <dl class="case-stat-strip">
            {d.client && (
              <div>
                <dt class="mono">Client</dt>
                <dd>{d.client}</dd>
              </div>
            )}
            {d.duration && (
              <div>
                <dt class="mono">Duration</dt>
                <dd>{d.duration}</dd>
              </div>
            )}
            {d.teamSize && (
              <div>
                <dt class="mono">Team size</dt>
                <dd>{d.teamSize} engineers</dd>
              </div>
            )}
            {d.role && (
              <div>
                <dt class="mono">{isBusiness ? 'Engagement lead role' : 'My role'}</dt>
                <dd>{d.role}</dd>
              </div>
            )}
          </dl>

          {d.outcome && (
            <div class="outcome-callout">
              <p class="mono outcome-callout-label">Business outcome</p>
              <p class="outcome-callout-text">{d.outcome}</p>
            </div>
          )}

          <div class="prose" dangerouslySetInnerHTML={{ __html: study.html }} />

          <nav class="case-next" aria-label="Next case study">
            <a href={`/work/${next.id}/`} class="case-next-link">
              <div>
                <span class="mono">Next case study</span>
                <strong>{next.data.title}</strong>
              </div>
              <Icon name="arrowRight" size={20} />
            </a>
          </nav>
        </div>
      </article>
      <ContactSection content={content} profile={content.profile} isBusiness={isBusiness} />
    </>
  );
}

export function BlogIndexPage({ content }: { content: SiteContent }) {
  return (
    <>
      <PageHeader
        eyebrow={content.profile.writing.eyebrow}
        title="Writing on Java, AI systems, and platforms."
        lead={content.profile.writing.subtitle}
      />
      <section class="section section-tint section-flush-top">
        <div class="container narrow-container">
          <ul class="blog-list">
            {content.posts.map((post) => (
              <li key={post.id}>
                <a href={`/blog/${post.id}/`} class="blog-row">
                  <div class="blog-meta mono">
                    <time datetime={post.data.date}>{formatDate(post.data.date)}</time>
                    <span>{post.readingMinutes} min read</span>
                  </div>
                  <div class="blog-main">
                    <h2>{post.data.title}</h2>
                    <p>{post.data.description}</p>
                    {post.data.tags.length > 0 && (
                      <ul class="tag-list tag-list-compact">
                        {post.data.tags.map((t) => <li class="tag mono" key={t}>{t}</li>)}
                      </ul>
                    )}
                  </div>
                  <span class="writing-arrow"><Icon name="arrowRight" size={18} /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

export function BlogPostPage({ content, post }: { content: SiteContent; post: BlogPost }) {
  return (
    <article class="case-detail blog-detail">
      <div class="container case-detail-container">
        <a href="/blog/" class="back-link mono"><Icon name="arrowLeft" size={15} /> All writing</a>
        <header class="case-detail-head">
          <div class="case-badges mono">
            <time class="mono blog-date-top" datetime={post.data.date}>{formatDate(post.data.date, true)}</time>
            <span class="badge-plain mono">{post.readingMinutes} min read</span>
          </div>
          <h1>{post.data.title}</h1>
          {post.data.description && <p class="case-detail-hook">{post.data.description}</p>}
          {post.data.tags.length > 0 && (
            <ul class="tag-list">
              {post.data.tags.map((t) => <li class="tag mono" key={t}>{t}</li>)}
            </ul>
          )}
        </header>
        <div class="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        <div class="case-next">
          <a href={`mailto:${content.profile.email}`} class="case-next-link">
            <div>
              <span class="mono">Working on something related?</span>
              <strong>Get in touch with Stephen</strong>
            </div>
            <Icon name="mail" size={20} />
          </a>
        </div>
      </div>
    </article>
  );
}

export function NotFoundPage({ content }: { content: SiteContent }) {
  return (
    <section class="section not-found">
      <div class="container narrow-container">
        <p class="eyebrow"><span class="eyebrow-tick" aria-hidden="true" />Error 404</p>
        <h1>This page isn't here.</h1>
        <p class="page-lead">The link may be out of date, or the page may have moved.</p>
        <div class="hero-actions">
          <a href="/" class="btn btn-primary">Back to home</a>
          <a href="/work/" class="btn btn-secondary">View case studies</a>
        </div>
      </div>
    </section>
  );
}
