import type { ComponentChildren } from 'preact';
import type { Target } from '../content/load';
import type { Profile } from '../content/load';
import { Icon, LogoMark } from './icons';

interface HeaderProps {
  profile: Profile;
  target: Target;
  currentPath: string;
}

export function SiteHeader({ profile, target, currentPath }: HeaderProps) {
  const isBusiness = target === 'business';
  const links = isBusiness
    ? [
        { href: '/#services', label: 'Capabilities' },
        { href: '/work/', label: 'Case Studies', active: currentPath.startsWith('/work') },
        { href: '/#engagements', label: 'Track Record' },
        { href: '/#approach', label: 'Approach' },
      ]
    : [
        { href: '/work/', label: 'Work', active: currentPath.startsWith('/work') },
        { href: '/blog/', label: 'Writing', active: currentPath.startsWith('/blog') },
        { href: '/#engagements', label: 'Experience' },
        { href: '/#approach', label: 'Approach' },
      ];

  return (
    <header class="site-header">
      <div class="container header-inner">
        <a href="/" class="brand" aria-label={`${profile.brand} home`}>
          <LogoMark />
          <span class="brand-text">
            <span class="brand-name">{profile.brand}</span>
            <span class="brand-sub">{isBusiness ? 'LLC · Platform Engineering' : 'Principal Architect'}</span>
          </span>
        </a>

        <button
          type="button"
          class="nav-toggle"
          aria-expanded="false"
          aria-controls="primary-nav"
          data-nav-toggle
        >
          <span class="sr-only">Menu</span>
          <span class="nav-toggle-bars" aria-hidden="true" />
        </button>

        <nav id="primary-nav" class="site-nav" aria-label="Primary" data-nav>
          <ul class="nav-links">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} class={l.active ? 'nav-link is-active' : 'nav-link'}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="/#contact" class="btn btn-primary btn-sm nav-cta">
            Get in touch
            <Icon name="arrowRight" size={15} />
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ profile, target }: { profile: Profile; target: Target }) {
  const year = new Date().getFullYear();
  const isBusiness = target === 'business';
  const emailHref = `mailto:${profile.email}`;

  return (
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-about">
          <a href="/" class="brand">
            <LogoMark />
            <span class="brand-name">{profile.legalName || profile.name}</span>
          </a>
          <p class="footer-desc">{profile.positioning}</p>
          <p class="footer-meta mono">{profile.location}</p>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Site</p>
          <ul>
            <li><a href="/#services">Capabilities</a></li>
            <li><a href="/work/">Case studies</a></li>
            {!isBusiness && <li><a href="/blog/">Writing</a></li>}
            <li><a href="/#engagements">{isBusiness ? 'Track record' : 'Experience'}</a></li>
            <li><a href="/#contact">Contact</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <p class="footer-heading">Direct contact</p>
          <ul>
            <li><a href={emailHref}>{profile.email}</a></li>
            {profile.phone && <li><a href={`tel:${profile.phone.replace(/[^0-9+]/g, '')}`}>{profile.phone}</a></li>}
            <li><a href="https://www.linkedin.com/in/stephenmainalink" rel="noopener">LinkedIn</a></li>
            {!isBusiness && <li><a href="https://github.com/akilisha" rel="noopener">GitHub</a></li>}
          </ul>
        </div>

        <div class="footer-col">
          <p class="footer-heading">{isBusiness ? 'Principal' : 'Firm'}</p>
          {isBusiness ? (
            <p class="footer-small">
              Stephen Maina — {profile.principalTitle}. Every engagement is led hands-on by the principal.
            </p>
          ) : (
            <p class="footer-small">
              Independent engineering firm. Vendor and C2C inquiries: <a href="https://kerbdrop.com">kerbdrop.com</a>
            </p>
          )}
          <p class="footer-small footer-engagement">{profile.engagementModel}</p>
        </div>
      </div>
      <div class="container footer-bottom mono">
        <span>&copy; {year} {isBusiness ? 'Kerbdrop LLC' : 'Stephen Maina · Kerbdrop'}. All rights reserved.</span>
        <span>{profile.location}</span>
      </div>
    </footer>
  );
}

export function Layout({
  profile,
  target,
  currentPath,
  children,
}: {
  profile: Profile;
  target: Target;
  currentPath: string;
  children: ComponentChildren;
}) {
  return (
    <>
      <a href="#main" class="skip-link">Skip to content</a>
      <SiteHeader profile={profile} target={target} currentPath={currentPath} />
      <main id="main">{children}</main>
      <SiteFooter profile={profile} target={target} />
    </>
  );
}
