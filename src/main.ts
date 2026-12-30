import 'lenis/dist/lenis.css';
import './style.css';
import { copy, profile, skills, type Category, type Language } from './data/content';
import { landingTitle } from './data/landingTitles';
import { pageCopy, projects } from './data/projects';
import { mountMotion, scrollTo, refreshMotion } from './motion';
import { PRODUCT_BACKUPS, type ProductBackup } from './data/productBackups';

const app = document.querySelector<HTMLDivElement>('#app')!;
const categories: Category[] = ['all', 'ecommerce', 'web', 'engineering'];
const storageKey = 'portfolio-language';

function readLanguage(): Language {
  const queryLanguage = new URLSearchParams(location.search).get('lang');
  if (queryLanguage === 'es' || queryLanguage === 'en') return queryLanguage;
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

let language = readLanguage();
let selectedCategory: Category = 'all';
let activeBackup: ProductBackup | undefined;
let activeView: 'desktop' | 'mobile' = 'desktop';
const archiveStores = ['all', 'Domus ES', 'Kalenza PT'] as const;
let selectedStore: typeof archiveStores[number] = 'all';
let searchTerm = '';
let cleanupMotion: (() => void) | undefined;
const highlightedIds = ['domus-hollycover', 'domus-core', 'kalenza-medicrest', 'kalenza-bikeaura'];
const highlighted = highlightedIds.flatMap((id) => PRODUCT_BACKUPS.filter((backup) => backup.id === id));
const homeSections = ['projects', 'experience', 'contact', 'backups', 'stack', 'education'];

function readRoute() {
  const path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  if (homeSections.includes(path)) return { page: 'home' as const, section: path };
  if (path === '' || path === 'top' || path === 'main') return { page: 'home' as const };
  if (path === 'landings') return { page: 'landings' as const };
  const project = projects.find(({ id }) => path === `proyecto/${id}`);
  if (project) return { page: 'project' as const, project };
  return { page: 'missing' as const };
}

let route = readRoute();
const projectPath = (id: string) => `#/proyecto/${id}`;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!);
}

function publicPath(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}

function setMetadata() {
  const strings = copy[language];
  const labels = pageCopy[language];
  const pageTitle = route.page === 'project' ? route.project.title[language]
    : route.page === 'landings' ? strings.archive : route.page === 'missing' ? labels.missing : '';
  const description = route.page === 'project' ? route.project.summary[language]
    : route.page === 'landings' ? labels.archiveIntro : strings.description;
  const title = pageTitle ? `${pageTitle} | ${profile.name}` : `${profile.name} | ${strings.role.split(' | ')[0]}`;
  document.documentElement.lang = language;
  document.title = title;
  const values = {
    'meta[name="description"]': description,
    'meta[property="og:title"]': title,
    'meta[property="og:description"]': description,
    'meta[property="og:locale"]': language === 'es' ? 'es_VE' : 'en_US',
    'meta[property="og:locale:alternate"]': language === 'es' ? 'en_US' : 'es_VE',
  };
  for (const [selector, value] of Object.entries(values)) {
    document.querySelector(selector)?.setAttribute('content', value);
  }
}

function tags(items: string[]) {
  if (!items.length) return '';
  return `<ul class="tags" role="list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function externalMark() {
  return `<span aria-hidden="true">↗</span><span class="sr-only"> (${copy[language].newWindow})</span>`;
}

function renderProjects(announce = false) {
  const strings = copy[language];
  const labels = pageCopy[language];
  const visible = projects.filter((project) => selectedCategory === 'all' || project.category === selectedCategory);
  app.querySelector('#project-grid')!.innerHTML = visible.map((project) => `
    <article class="project-card ${project.store ? 'project-card-featured' : ''}">
      <p class="project-category">${escapeHtml(project.context[language])}</p>
      <h3><a href="${projectPath(project.id)}">${escapeHtml(project.title[language])}</a></h3>
      <p>${escapeHtml(project.summary[language])}</p>
      ${tags(project.tags)}
      <div class="project-links">
        <a href="${projectPath(project.id)}">${labels.viewCase} <span aria-hidden="true">→</span></a>
        ${project.link ? `<a href="${escapeHtml(project.link.url)}" target="_blank" rel="noopener noreferrer" data-external-window>${project.link.label[language]} ${externalMark()}</a>` : ''}
      </div>
    </article>
  `).join('');
  if (announce) app.querySelector('#project-status')!.textContent = strings.projectCount(visible.length);
  app.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.category === selectedCategory));
  });
}

function backupDetails(backup: ProductBackup) {
  const strings = copy[language];
  return `
      <div class="backup-content">
        <p class="project-category">${escapeHtml(backup.store)} · ${escapeHtml(backup.platform)}</p>
        <h3>${escapeHtml(landingTitle(backup, language))}</h3>
        <p>${escapeHtml(language === 'es' ? backup.summaryEs : backup.summaryEn)}</p>
        ${tags(backup.tags.map((tag) => language === 'en' && tag === 'España' ? 'Spain' : tag))}
        <div class="backup-card-actions">
          <button type="button" class="button button-secondary" data-backup="${escapeHtml(backup.id)}" aria-label="${strings.preview} · ${escapeHtml(landingTitle(backup, language))}">${strings.preview} <span aria-hidden="true">↗</span></button>
          <a class="text-link" href="${escapeHtml(publicPath(backup.archiveUrl))}" target="_blank" rel="noopener noreferrer" data-external-window>${strings.openArchive} ${externalMark()}</a>
        </div>
      </div>`;
}

function renderBackups(backups: ProductBackup[]) {
  const strings = copy[language];
  if (!backups.length) return `<div class="archive-empty"><p>${strings.archiveEmpty}</p></div>`;
  return `<div class="backup-grid">${backups.map((backup) => `
    <article class="backup-card">
      <div class="backup-preview-duo">
        <div class="preview-mini-desktop">
          <div class="mini-chrome" aria-hidden="true"><span class="chrome-dots"><i></i><i></i><i></i></span><span class="chrome-label">${strings.desktopLabel}</span></div>
          <div class="mini-frame">
            <img class="backup-cover" loading="lazy" src="${escapeHtml(publicPath(backup.desktopImage))}" alt="${escapeHtml(landingTitle(backup, language))} · ${strings.desktop}" />
          </div>
        </div>
        <div class="preview-mini-mobile">
          <div class="mini-chrome mini-chrome--mobile" aria-hidden="true"><span class="chrome-notch"></span></div>
          <div class="mini-frame mini-frame--mobile">
            <img class="backup-cover-mobile" loading="lazy" src="${escapeHtml(publicPath(backup.mobileImage))}" alt="${escapeHtml(landingTitle(backup, language))} · ${strings.mobile}" />
          </div>
        </div>
      </div>
      ${backupDetails(backup)}
    </article>
  `).join('')}</div>`;
}

function renderBackupView() {
  if (!activeBackup) return;
  const strings = copy[language];
  const dialog = app.querySelector<HTMLDialogElement>('#backup-dialog')!;
  dialog.querySelector('#backup-dialog-title')!.textContent = landingTitle(activeBackup, language);
  dialog.querySelector('#backup-dialog-summary')!.textContent = language === 'es' ? activeBackup.summaryEs : activeBackup.summaryEn;
  dialog.querySelector('.preview-area')!.scrollTop = 0;
  dialog.querySelector<HTMLAnchorElement>('#backup-archive-link')!.href = publicPath(activeBackup.archiveUrl);
  dialog.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((button) => {
    const selected = button.dataset.view === activeView;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  dialog.querySelector('#backup-panel')!.setAttribute('aria-labelledby', `preview-${activeView}`);
  const image = dialog.querySelector<HTMLImageElement>('#backup-image')!;
  image.src = publicPath(activeView === 'desktop' ? activeBackup.desktopImage : activeBackup.mobileImage);
  image.alt = `${landingTitle(activeBackup, language)} · ${strings[activeView]}`;
  image.classList.toggle('mobile-preview', activeView === 'mobile');
}

function cvLink() {
  const strings = copy[language];
  const file = `CV_Johandry_Maldonado_${language.toUpperCase()}.pdf`;
  return `<a class="button button-secondary" href="${publicPath(`/cv/${file}`)}" download aria-label="${strings.downloadCv} · ${strings.cvName}">${strings.downloadCv} <span aria-hidden="true">↓</span></a>`;
}

function renderHome() {
  const strings = copy[language];
  return `
      <section class="wrap hero" aria-labelledby="hero-heading">
        <div class="hero-meta">
          <p>${strings.location}</p>
          <p class="availability"><span aria-hidden="true"></span>${strings.available}</p>
        </div>
        <h1 id="hero-heading">Johandry <em>Maldonado</em></h1>
        <div class="hero-body">
          <p class="hero-role">${strings.role}</p>
          <div>
            <p class="hero-pitch">${strings.pitch}</p>
            <div class="hero-actions">
              <a class="button button-primary" href="#/projects">${strings.seeProjects} <span aria-hidden="true">↓</span></a>
              ${cvLink()}
              <a class="text-link" href="#/contact">${strings.reachOut} <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
      </section>
      <section class="metrics" aria-label="${strings.metrics}">
        <dl class="wrap metric-grid">
          <div><dt>${strings.launches}</dt><dd data-count="+300">+300</dd></div>
          <div><dt>${strings.markets}</dt><dd>${language === 'es' ? 'España y Portugal' : 'Spain & Portugal'}</dd></div>
          <div><dt>${strings.english}</dt><dd>B2</dd></div>
          <div><dt>${strings.remote}</dt><dd data-count="100%">100%</dd></div>
        </dl>
      </section>
      <section class="wrap section" id="projects" aria-labelledby="projects-heading">
        <div class="section-header">
          <h2 id="projects-heading">${strings.projectHeading}</h2>
          <div class="filters" role="group" aria-label="${strings.filter}">
            ${categories.map((category) => `<button type="button" data-category="${category}">${strings.categories[category]}</button>`).join('')}
          </div>
        </div>
        <p class="sr-only" id="project-status" role="status"></p>
        <div class="project-grid" id="project-grid"></div>
      </section>
      <section class="wrap section archive" id="backups" aria-labelledby="backups-heading">
        <h2 id="backups-heading">${strings.archive}</h2>
        ${renderBackups(highlighted)}
        <a class="button button-primary archive-cta" href="#/landings">${pageCopy[language].archiveCta} <span aria-hidden="true">→</span></a>
      </section>
      <section class="experience-band" id="experience" aria-labelledby="experience-heading">
        <div class="wrap section experience-layout">
          <h2 id="experience-heading">${strings.experienceHeading}</h2>
          <article class="experience-card">
            <div class="job-details"><p>Ecom Enterprise</p><p>${strings.period}</p></div>
            <h3>${strings.position}</h3>
            <p>${strings.workMode}</p>
            <ul>${strings.responsibilities.map((item) => `<li>${item}</li>`).join('')}</ul>
          </article>
        </div>
      </section>
      <section class="wrap section" id="stack" aria-labelledby="stack-heading">
        <h2 id="stack-heading">${strings.techHeading}</h2>
        <div class="skills-grid">
          ${skills.map((skill) => `<article><h3>${skill.title[language]}</h3>${tags(skill.items[language])}</article>`).join('')}
        </div>
      </section>
      <section class="wrap section education-layout" id="education" aria-labelledby="education-heading">
        <h2 id="education-heading">${strings.education}</h2>
        <div class="education-list">
          <article><h3>${strings.degree}</h3><p>${strings.university} · ${strings.degreePeriod}</p></article>
          <article><h3>${strings.certificate}</h3><p>freeCodeCamp · 2023</p><a class="text-link" href="https://www.freecodecamp.org/certification/johandrymaldonado/responsive-web-design" target="_blank" rel="noopener noreferrer" data-external-window>${strings.seeCertificate} ${externalMark()}</a></article>
          <article><h3>${strings.languages}</h3><p>${strings.spoken}</p></article>
        </div>
      </section>
  `;
}

function renderArchive() {
  const strings = copy[language];
  const labels = pageCopy[language];
  const storeNames = { all: labels.all, 'Domus ES': `${labels.spain} · Domus`, 'Kalenza PT': `${labels.portugal} · Kalenza` };
  return `
    <section class="wrap hero page-hero" aria-labelledby="hero-heading">
      ${backHomeLink()}
      <h1 id="hero-heading">${strings.archive}</h1>
      <p class="hero-pitch">${labels.archiveIntro}</p>
    </section>
    <section class="wrap archive" aria-label="${labels.gallery}">
      <div class="archive-controls">
        <div class="filters" role="group" aria-label="${labels.marketFilter}">
          ${archiveStores.map((store) => `<button type="button" data-store="${store}" aria-pressed="${store === selectedStore}">${storeNames[store]} (${store === 'all' ? highlighted.length : highlighted.filter((item) => item.store === store).length})</button>`).join('')}
        </div>
        <label class="archive-search">
          <span>${labels.search}</span>
          <input id="landing-search" type="search" value="${escapeHtml(searchTerm)}" />
        </label>
      </div>
      <p id="archive-status" class="archive-status" role="status"></p>
      <div id="archive-results"></div>
    </section>`;
}

function updateArchive() {
  const normalized = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const query = normalized(searchTerm.trim());
  const visible = highlighted.filter((item) =>
    (selectedStore === 'all' || item.store === selectedStore) &&
    [item.title, landingTitle(item, 'es'), landingTitle(item, 'en')].some((name) => normalized(name).includes(query))
  );
  app.querySelector('#archive-results')!.innerHTML = renderBackups(visible);
  app.querySelector('#archive-status')!.textContent = pageCopy[language].results(visible.length);
  app.querySelectorAll<HTMLButtonElement>('[data-store]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.store === selectedStore));
  });
}

function backHomeLink() {
  return `<a class="text-link back-home" href="#/"><span aria-hidden="true">←</span> ${pageCopy[language].backHome}</a>`;
}

function renderShowcase(shots: { kind: 'desktop' | 'mobile'; src: string; alt: string; caption: string }[]) {
  if (!shots.length) return '';
  const strings = copy[language];
  return `
  <div class="case-shots" data-scroll-showcase>
    ${shots.map((shot) => `
      <figure class="case-shot case-shot--${shot.kind}">
        <div class="case-shot-chrome" aria-hidden="true">
          ${shot.kind === 'desktop'
            ? `<span class="chrome-dots"><i></i><i></i><i></i></span><span class="chrome-label">${strings.desktopLabel}</span>`
            : `<span class="chrome-notch"></span><span class="chrome-label">${strings.mobileLabel}</span>`}
        </div>
        <div class="case-shot-frame" role="region" tabindex="0" aria-label="${escapeHtml(shot.alt)}">
          <img src="${escapeHtml(publicPath(shot.src))}" alt="${escapeHtml(shot.alt)}" loading="eager" data-scroll-pan />
        </div>
        <figcaption>${escapeHtml(shot.caption)}</figcaption>
      </figure>
    `).join('')}
  </div>`;
}

function renderLanding(backup: ProductBackup) {
  const strings = copy[language];
  const title = landingTitle(backup, language);
  return `
    <article class="case-landing">
      ${backupDetails(backup)}
      ${renderShowcase([
        { kind: 'desktop', src: backup.desktopImage, alt: `${title} · ${strings.desktop}`, caption: `${strings.desktopLabel} · 1440 px` },
        { kind: 'mobile', src: backup.mobileImage, alt: `${title} · ${strings.mobile}`, caption: `${strings.mobileLabel} · 390 px` },
      ])}
    </article>`;
}

function renderProject(project: typeof projects[number]) {
  const strings = copy[language];
  const labels = pageCopy[language];
  const index = projects.indexOf(project);
  const previous = projects[(index - 1 + projects.length) % projects.length]!;
  const next = projects[(index + 1) % projects.length]!;
  return `
    <article class="case-study">
      <header class="wrap hero page-hero">
        ${backHomeLink()}
        <p class="project-category">${escapeHtml(project.context[language])}</p>
        <h1 id="hero-heading">${escapeHtml(project.title[language])}</h1>
        <p class="hero-pitch">${escapeHtml(project.summary[language])}</p>
        <dl class="case-details">
          <div><dt>${labels.role}</dt><dd>${escapeHtml(project.role[language])}</dd></div>
          <div><dt>${labels.context}</dt><dd>${escapeHtml(project.context[language])}</dd></div>
          <div><dt>${labels.period}</dt><dd>${escapeHtml(project.period[language])}</dd></div>
        </dl>
        ${tags(project.tags)}
        ${project.link ? `<a class="button button-secondary case-external" href="${escapeHtml(project.link.url)}" target="_blank" rel="noopener noreferrer" data-external-window>${project.link.label[language]} ${externalMark()}</a>` : ''}
      </header>
      ${project.metrics ? `<section class="metrics" aria-label="${strings.metrics}"><dl class="wrap metric-grid case-metrics">
        ${project.metrics.map(({ value, label }) => `<div><dt>${escapeHtml(label[language])}</dt><dd data-count="${escapeHtml(value)}">${escapeHtml(value)}</dd></div>`).join('')}
      </dl></section>` : ''}
      <div class="wrap section case-narrative">
        ${([[labels.challenge, project.challenge], [labels.approach, project.approach], [labels.result, project.result]] as const)
          .map(([heading, body]) => `<section><h2>${heading}</h2><p>${escapeHtml(body[language])}</p></section>`).join('')}
      </div>
      <section class="wrap archive case-visual" aria-labelledby="case-visual-heading">
        ${project.store ? `
          <h2 id="case-visual-heading">${labels.gallery} · ${project.store}</h2>
          ${highlighted.filter(backup => backup.store === project.store).map(renderLanding).join('')}
        ` : `
          <h2 id="case-visual-heading">${labels.visual}</h2>
          ${renderShowcase(project.screenshots?.map(shot => ({
            ...shot, alt: shot.alt[language], caption: shot.caption[language],
          })) ?? [])}
          <ol class="case-diagram">
            ${project.steps.map((step) => `<li>${escapeHtml(step[language])}</li>`).join('')}
          </ol>
        `}
      </section>
      <div class="wrap case-actions">
        <a class="button button-primary" href="#contact" data-scroll="contact">${strings.reachOut} <span aria-hidden="true">↗</span></a>
        ${cvLink()}
      </div>
      <nav class="wrap case-pagination" aria-label="${labels.pagination}">
        <a href="${projectPath(previous.id)}"><span>← ${labels.previous}</span><strong>${escapeHtml(previous.title[language])}</strong></a>
        <a href="${projectPath(next.id)}"><span>${labels.next} →</span><strong>${escapeHtml(next.title[language])}</strong></a>
      </nav>
    </article>`;
}

function render() {
  const strings = copy[language];
  setMetadata();
  cleanupMotion?.();
  activeBackup = undefined;
  app.innerHTML = `
    <div class="reading-progress" aria-hidden="true"></div>
    <a class="skip-link" href="#main" data-scroll="main">${strings.skip}</a>
    <header class="site-header" id="top">
      <div class="wrap header-layout">
        <a href="#/" class="brand" aria-label="${profile.name}"><span class="brand-dot" aria-hidden="true"></span>Johandry<span class="brand-surname"> Maldonado</span></a>
        <nav class="main-nav" aria-label="${strings.navigation}">
          <a href="#/projects">${strings.projects}</a>
          <a href="#/landings" ${route.page === 'landings' ? 'aria-current="page"' : ''}>${pageCopy[language].landingNav}</a>
          <a href="#/experience">${strings.experience}</a>
          <a href="#/contact">${strings.contact}</a>
        </nav>
        <div class="language-switch" role="group" aria-label="${strings.language}">
          <button type="button" data-language="es" lang="es" aria-label="Español" aria-pressed="${language === 'es'}">ES</button>
          <button type="button" data-language="en" lang="en" aria-label="English" aria-pressed="${language === 'en'}">EN</button>
        </div>
      </div>
    </header>
    <main id="main" tabindex="-1">
      ${route.page === 'home' ? renderHome()
        : route.page === 'landings' ? renderArchive()
        : route.page === 'project' ? renderProject(route.project)
        : `<section class="wrap hero page-hero">${backHomeLink()}<h1>${pageCopy[language].missing}</h1><p>${pageCopy[language].missingBody}</p></section>`}
    </main>
    <footer class="contact" id="contact" aria-labelledby="contact-heading">
      <div class="wrap section">
        <h2 id="contact-heading">${strings.contactHeading}</h2>
        <address>
          <div class="email-line"><a href="mailto:${profile.email}">${profile.email}</a><button type="button" class="button button-secondary" id="copy-email">${strings.copyEmail}</button></div>
          <p id="copy-feedback" class="copy-feedback" role="status"></p>
          <a href="${profile.phoneUrl}">${profile.phone}</a>
          <p>${strings.location} · ${strings.available}</p>
        </address>
        <div class="footer-bottom">
          <ul class="socials" role="list">${profile.socials.map(([label, link]) => `<li><a href="${link}" target="_blank" rel="noopener noreferrer" data-external-window>${label} ${externalMark()}</a></li>`).join('')}</ul>
          <a class="text-link" href="#top" data-scroll="top">${strings.backToTop} <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
    <dialog id="backup-dialog" aria-labelledby="backup-dialog-title" aria-describedby="backup-dialog-summary">
      <div class="dialog-heading">
        <h2 id="backup-dialog-title"></h2>
        <form method="dialog"><button autofocus class="button button-secondary" aria-label="${strings.close}">×</button></form>
      </div>
      <p id="backup-dialog-summary"></p>
      <div class="dialog-actions">
        <div class="filters" role="tablist" aria-label="${strings.preview}">
          <button type="button" role="tab" id="preview-desktop" aria-controls="backup-panel" data-view="desktop">${strings.desktop}</button>
          <button type="button" role="tab" id="preview-mobile" aria-controls="backup-panel" data-view="mobile">${strings.mobile}</button>
        </div>
        <a id="backup-archive-link" class="text-link" target="_blank" rel="noopener noreferrer" data-external-window>${strings.openArchive} ${externalMark()}</a>
      </div>
      <div class="preview-area" id="backup-panel" role="tabpanel" tabindex="0" data-lenis-prevent><img id="backup-image" alt="" /></div>
    </dialog>
  `;
  if (route.page === 'home') renderProjects();
  if (route.page === 'landings') updateArchive();
  cleanupMotion = mountMotion(app);
}

async function copyEmail() {
  const feedback = app.querySelector('#copy-feedback')!;
  try {
    await navigator.clipboard.writeText(profile.email);
    feedback.textContent = copy[language].copied;
  } catch {
    const address = app.querySelector('a[href^="mailto:"]')!;
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    feedback.textContent = copy[language].copyFailed;
  }
}

function openExternalWindow(link: HTMLAnchorElement) {
  const url = new URL(link.href);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  const width = Math.max(1, Math.min(1280, window.screen.availWidth - 80));
  const height = Math.max(1, Math.min(820, window.screen.availHeight - 80));
  const left = Math.max(20, Math.round((window.screen.availWidth - width) / 2));
  const top = Math.max(20, Math.round((window.screen.availHeight - height) / 2));
  // Keep the blank window handle so a blocked popup can use the anchor's native fallback.
  const popup = window.open('about:blank', '_blank', `popup=yes,width=${width},height=${height},left=${left},top=${top}`);
  if (!popup) return false;
  try {
    popup.opener = null;
    const destination = popup.document.createElement('a');
    destination.href = url.href;
    destination.rel = 'noopener noreferrer';
    popup.document.body.append(destination);
    destination.click();
    return true;
  } catch {
    popup.close();
    return false;
  }
}

app.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const externalLink = event.target.closest<HTMLAnchorElement>('a[data-external-window]');
  if (externalLink && externalLink.href) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (openExternalWindow(externalLink)) event.preventDefault();
    return;
  }
  const scrollLink = event.target.closest<HTMLAnchorElement>('[data-scroll]');
  if (scrollLink) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(scrollLink.dataset.scroll!);
    if (target) {
      event.preventDefault();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      scrollTo(target);
    }
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const { category, backup, view, language: next } = button.dataset;
  if (next === 'es' || next === 'en') {
    if (next === language) return;
    const previousPosition = window.scrollY;
    language = next;
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // The URL preserves the choice when storage is unavailable.
    }
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(history.state, '', url);
    render();
    scrollTo(previousPosition, true);
    refreshMotion();
    app.querySelector<HTMLButtonElement>(`[data-language="${language}"]`)?.focus({ preventScroll: true });
  }
  if (category && categories.includes(category as Category)) {
    selectedCategory = category as Category;
    renderProjects(true);
    refreshMotion();
  }
  const store = archiveStores.find((item) => item === button.dataset.store);
  if (store && route.page === 'landings') {
    selectedStore = store;
    updateArchive();
    refreshMotion();
  }
  if (backup) {
    activeBackup = highlighted.find((item) => item.id === backup);
    if (!activeBackup) return;
    activeView = 'desktop';
    renderBackupView();
    app.querySelector<HTMLDialogElement>('#backup-dialog')!.showModal();
  }
  if (view === 'desktop' || view === 'mobile') {
    activeView = view;
    renderBackupView();
  }
  if (button.id === 'copy-email') void copyEmail();
});

app.addEventListener('keydown', (event) => {
  if (!(event.target instanceof HTMLButtonElement) || !event.target.dataset.view) return;
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  activeView = event.key === 'Home' ? 'desktop' : event.key === 'End' ? 'mobile'
    : activeView === 'desktop' ? 'mobile' : 'desktop';
  renderBackupView();
  app.querySelector<HTMLButtonElement>(`[data-view="${activeView}"]`)?.focus();
});

app.addEventListener('input', (event) => {
  if (!(event.target instanceof HTMLInputElement) || event.target.id !== 'landing-search') return;
  searchTerm = event.target.value;
  updateArchive();
  refreshMotion();
});

function positionRoute(focus: boolean) {
  const section = route.page === 'home' && route.section ? document.getElementById(route.section) : null;
  const target = section ?? document.getElementById('main')!;
  if (focus) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  scrollTo(section ?? 0, true);
  refreshMotion();
}

window.addEventListener('hashchange', () => {
  const previousRoute = route;
  route = readRoute();
  if (route.page !== 'home' || previousRoute.page !== 'home') {
    render();
  }
  positionRoute(true);
});

render();
positionRoute(false);
