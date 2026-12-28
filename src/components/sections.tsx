import type { ComponentType } from 'preact';
import type { SiteContent, CaseStudy, Profile } from '../content/load';
import { formatDate } from '../content/load';
import { Icon, serviceIcon } from './icons';

export interface SectionProps {
  content: SiteContent;
  profile: Profile;
  isBusiness: boolean;
}

type SectionComponent = ComponentType<SectionProps>;

function SectionHead({
  eyebrow,
  heading,
  lead,
  link,
  dark = false,
}: {
  eyebrow: string;
  heading: string;
  lead?: string;
  link?: { href: string; label: string };
  dark?: boolean;
}) {
  return (
    <div class={`section-head${dark ? ' section-head-dark' : ''}`}>
      <div class="section-head-main">
        <p class="eyebrow"><span class="eyebrow-tick" aria-hidden="true" />{eyebrow}</p>
        <h2>{heading}</h2>
        {lead && <p class="section-lead">{lead}</p>}
      </div>
      {link && (
        <a href={link.href} class="section-more">
          {link.label}
          <Icon name="arrowRight" size={16} />
        </a>
      )}
    </div>
  );
}

export function HeroSection({ profile, isBusiness }: SectionProps) {
  const h = profile.hero;
  return (
    <section class="hero-band">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="hero-eyebrow mono">{h.eyebrow}</p>
          <h1 class="hero-title">{h.title}</h1>
          <p class="hero-subtitle">{h.subtitle}</p>
          <div class="hero-actions">
            <a href={h.primaryCta.href} class="btn btn-accent btn-lg">
              {h.primaryCta.label}
              <Icon name="arrowRight" size={17} />
            </a>
            {h.secondaryCta && (
              <a href={h.secondaryCta.href} class="btn btn-ghost-dark btn-lg">
                {h.secondaryCta.label}
              </a>
            )}
          </div>
          <div class="hero-meta mono">
            <span>{isBusiness ? `Principal: ${profile.principal}, ${profile.principalTitle}` : profile.location}</span>
            <span class="hero-meta-dot" aria-hidden="true">/</span>
            <span>{profile.engagementModel}</span>
          </div>
        </div>
        <div class="hero-panel" aria-label="Selected outcomes">
          <div class="hero-panel-head mono">SELECTED PROOF</div>
          <ul class="hero-panel-list">
            <li>
              <span class="hp-stat mono">3,600+</span>
              <span class="hp-text">Projects migrated off VMware Tanzu at Discover Financial Services</span>
            </li>
            <li>
              <span class="hp-stat mono">600+ &rarr; 1</span>
              <span class="hp-text">CI/CD pipelines consolidated into a single governed pipeline definition</span>
            </li>
            <li>
              <span class="hp-stat mono">100+</span>
              <span class="hp-text">Partner businesses served by domain-owned CDC data views</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ProofSection({ profile }: SectionProps) {
  return (
    <section class="proof-band" aria-label="Key metrics">
      <div class="container proof-grid">
        {profile.proof.map((item) => (
          <div class="proof-item" key={item.label}>
            <span class="proof-value mono">{item.value}</span>
            <span class="proof-label">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ServicesSection({ profile }: SectionProps) {
  const copy = profile.sectionCopy.services;
  return (
    <section id="services" class="section">
      <div class="container">
        <SectionHead eyebrow={copy.eyebrow} heading={copy.heading} lead={copy.lead} />
        <div class="services-grid">
          {profile.specializations.map((s, i) => (
            <article class="service-card" key={s.title}>
              <div class="service-top">
                <span class="icon-box">
                  <Icon name={serviceIcon(i)} size={22} />
                </span>
                <span class="mono card-index">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3>{s.title}</h3>
              <p class="service-detail">{s.detail}</p>
              {s.tags.length > 0 && (
                <ul class="tag-list" aria-label="Technologies">
                  {s.tags.map((t) => <li class="tag mono" key={t}>{t}</li>)}
                </ul>
              )}
              <div class="service-foot">
                <span class="proven-at">Proven at <strong>{s.client}</strong></span>
                {s.caseStudy && (
                  <a href={`/work/${s.caseStudy}/`} class="service-case-link">
                    Case study <Icon name="arrowUpRight" size={14} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CaseStudyRow({ study, index }: { study: CaseStudy; index: number }) {
  const d = study.data;
  const meta = [
    d.duration,
    d.teamSize ? `Team of ${d.teamSize}` : undefined,
    d.role,
  ].filter(Boolean);

  return (
    <li class="case-row">
      <a href={`/work/${study.id}/`} class="case-row-link">
        <div class="case-row-left">
          <span class="mono case-num">{String(index + 1).padStart(2, '0')}</span>
          <span class="mono case-sector">{d.sector}</span>
          {d.client && <span class="case-client">{d.client}</span>}
        </div>
        <div class="case-row-main">
          <h3>{d.title}</h3>
          <p class="case-hook">{d.hook}</p>
          {d.outcome && (
            <p class="case-outcome"><span class="outcome-label mono">Outcome</span>{d.outcome}</p>
          )}
        </div>
        <div class="case-row-right">
          <p class="mono case-meta">{meta.join(' · ')}</p>
          {d.stack.length > 0 && (
            <ul class="tag-list tag-list-compact" aria-label="Stack">
              {d.stack.slice(0, 5).map((t) => <li class="tag mono" key={t}>{t}</li>)}
            </ul>
          )}
          <span class="case-read">
            Read case study <Icon name="arrowRight" size={15} />
          </span>
        </div>
      </a>
    </li>
  );
}

export function CaseworkSection({ content, profile }: SectionProps) {
  const copy = profile.sectionCopy.casework;
  return (
    <section id="case-studies" class="section section-tint">
      <div class="container">
        <SectionHead
          eyebrow={copy.eyebrow}
          heading={copy.heading}
          lead={copy.lead}
          link={{ href: '/work/', label: 'All case studies' }}
        />
        <ol class="case-list">
          {content.casework.map((study, i) => (
            <CaseStudyRow study={study} index={i} key={study.id} />
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ThesisSection({ profile }: SectionProps) {
  const t = profile.thesis;
  return (
    <section id="approach" class="section section-dark">
      <div class="container">
        <SectionHead eyebrow={t.eyebrow} heading={t.heading} lead={t.lead} dark />
        <div class="milestone-grid">
          {t.milestones.map((m, i) => (
            <article class="milestone" key={m.title}>
              <div class="milestone-era mono">
                <span class="milestone-step">{String(i + 1).padStart(2, '0')}</span>
                {m.era}
              </div>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </article>
          ))}
        </div>
        <div class="thesis-closing">
          <span class="thesis-closing-mark mono">Now</span>
          <p>{t.closing}</p>
        </div>
      </div>
    </section>
  );
}

export function WhySection({ profile, isBusiness }: SectionProps) {
  const copy = profile.sectionCopy.why;
  return (
    <section id="why" class="section">
      <div class="container">
        <SectionHead
          eyebrow={isBusiness ? 'Why Kerbdrop' : copy.eyebrow}
          heading={copy.heading}
        />
        <div class="diff-grid">
          {profile.differentiators.map((d, i) => (
            <div class="diff-item" key={d.title}>
              <div class="diff-marker mono">{String(i + 1).padStart(2, '0')}</div>
              <div>
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EngagementsSection({ profile, isBusiness }: SectionProps) {
  const copy = profile.sectionCopy.engagements;
  return (
    <section id="engagements" class="section section-tint">
      <div class="container split-layout">
        <div class="split-side">
          <p class="eyebrow"><span class="eyebrow-tick" aria-hidden="true" />{copy.eyebrow}</p>
          <h2>{copy.heading}</h2>
          {copy.lead && <p class="section-lead">{copy.lead}</p>}
          <p class="split-note">
            {isBusiness || !profile.credentials
              ? 'Engagements span fintech, healthcare, insurance, and retail platforms — delivered directly inside enterprise teams and vendor partnerships.'
              : `${profile.credentials.yearsExperience} years across fintech, healthcare, insurance, and retail platforms — delivering directly inside enterprise teams and vendor partnerships.`}
          </p>
        </div>
        <div class="engagement-table-wrap">
          <table class="engagement-table">
            <thead>
              <tr>
                <th class="mono">Client</th>
                <th class="mono">Scope</th>
                <th class="mono engagement-years-head">Period</th>
              </tr>
            </thead>
            <tbody>
              {profile.engagements.map((e) => (
                <tr key={e.org}>
                  <td class="eng-org">{e.org}</td>
                  <td class="eng-note">{e.note}</td>
                  <td class="eng-years mono">{e.years}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function CredentialsSection({ profile }: SectionProps) {
  if (!profile.credentials) return null;
  const credentials = profile.credentials;
  const copy = profile.sectionCopy.credentials;
  return (
    <section id="credentials" class="section section-compact">
      <div class="container">
        <SectionHead eyebrow={copy.eyebrow} heading={copy.heading} />
        <div class="cred-grid">
          <div class="cred-block">
            <h3 class="mono">Education</h3>
            <ul class="cred-list">
              {credentials.education.map((ed) => {
                const [degree, school] = ed.split(', ');
                return (
                  <li key={ed}>
                    <span class="cred-primary">{degree}</span>
                    {school && <span class="cred-secondary">{school}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
          <div class="cred-block">
            <h3 class="mono">Certifications</h3>
            <ul class="cred-list">
              {credentials.certifications.map((c) => (
                <li key={c}>
                  <span class="cred-primary"><Icon name="check" size={16} class="check-icon" />{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div class="cred-block">
            <h3 class="mono">Base & availability</h3>
            <ul class="cred-list">
              <li>
                <span class="cred-primary"><Icon name="pin" size={16} class="check-icon" />{profile.location}</span>
                <span class="cred-secondary">Remote-first delivery across US time zones</span>
              </li>
              <li>
                <span class="cred-primary">{profile.engagementModel}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WritingSection({ content, profile }: SectionProps) {
  const w = profile.writing;
  const posts = content.posts.slice(0, 4);
  return (
    <section id="writing" class="section section-tint">
      <div class="container">
        <SectionHead
          eyebrow={w.eyebrow}
          heading={w.heading}
          lead={w.subtitle}
          link={{ href: '/blog/', label: 'All writing' }}
        />
        <ul class="writing-list">
          {posts.map((p) => (
            <li key={p.id}>
              <a href={`/blog/${p.id}/`} class="writing-row">
                <div class="writing-date mono">
                  <time datetime={p.data.date}>{formatDate(p.data.date)}</time>
                  <span>{p.readingMinutes} min read</span>
                </div>
                <div class="writing-body">
                  <h3>{p.data.title}</h3>
                  <p>{p.data.description}</p>
                </div>
                <span class="writing-arrow"><Icon name="arrowRight" size={18} /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ContactSection({ profile }: SectionProps) {
  const c = profile.contact;
  const telHref = profile.phone ? `tel:${profile.phone.replace(/[^0-9+]/g, '')}` : undefined;
  return (
    <section id="contact" class="contact-band">
      <div class="container contact-grid">
        <div class="contact-copy">
          <p class="eyebrow eyebrow-dark"><span class="eyebrow-tick" aria-hidden="true" />{c.eyebrow}</p>
          <h2>{c.heading}</h2>
          <p>{c.body}</p>
        </div>
        <div class="contact-actions-card">
          <p class="mono contact-card-label">DIRECT LINE — NO STAFFING LAYER</p>
          <a href={`mailto:${profile.email}`} class="btn btn-accent btn-lg btn-block">
            <Icon name="mail" size={18} />
            {profile.email}
          </a>
          <div class="contact-secondary-links">
            {profile.phone && telHref && (
              <a href={telHref} class="contact-link mono">
                <Icon name="phone" size={16} /> {profile.phone}
              </a>
            )}
            <a href="https://www.linkedin.com/in/stephenmainalink" class="contact-link mono" rel="noopener">
              LinkedIn <Icon name="arrowUpRight" size={14} />
            </a>
          </div>
          <p class="contact-model">{profile.engagementModel}</p>
        </div>
      </div>
    </section>
  );
}

export const SECTION_COMPONENTS: Record<string, SectionComponent> = {
  hero: HeroSection,
  proof: ProofSection,
  services: ServicesSection,
  casework: CaseworkSection,
  thesis: ThesisSection,
  why: WhySection,
  engagements: EngagementsSection,
  credentials: CredentialsSection,
  writing: WritingSection,
  contact: ContactSection,
};
