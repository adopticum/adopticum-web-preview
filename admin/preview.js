// Previews in the CMS (step A13). Each content type is shown as its page looks
// on the site, followed by its card as it looks in lists and on the home page.
// People and publications have no page of their own and are shown as in their
// list. Served as /admin/preview.js (src/pages/admin/preview.js.ts) and loaded
// by /admin/ after Sveltia CMS. Plain JavaScript with the CMS's own React, so
// there is no build step.
//
// KEEP IN STEP WITH THE SITE. This file copies the markup of the templates and
// src/cms/preview.css copies their styles. When a template, a card or their
// styles change, change the preview in the same pull request:
//
//   sidor          src/components/templates/GeneralPage.astro
//   tjanster       src/components/templates/ServicePage.astro, ServiceList.astro
//   nyheter        src/components/templates/NewsPage.astro, NewsList.astro
//   case           src/components/templates/CasePage.astro, CaseList.astro
//   projekt        src/components/templates/ProjectPage.astro, ProjectList.astro
//   sensorer       src/components/templates/SensorPage.astro, SensorList.astro
//   personer       src/components/PersonCard.astro, templates/PeopleList.astro
//   publikationer  src/components/templates/PublicationList.astro, PublicationItem.astro
//   shared         src/components/PageHeader.astro, Card.astro, CardGrid.astro,
//                  RelatedBlock.astro, ExampleBanner.astro, PageImage.astro (A15),
//                  DocumentList.astro (A18), Breadcrumb.astro (A19)
//   startsida      src/components/templates/HomePage.astro (A14)
//   labs           src/components/templates/LabsPage.astro (A19, A20)
//   meny           src/components/Header.astro (A14)
//   sidfot         src/components/Footer.astro (A14)
//   listsida-*     the top of ServiceList, CaseList, ProjectList and NewsList:
//                  PageHeader, ListIntro.astro and Feature.astro (A16)
//   brödtext       the image block (src/cms/bild.js, A17), the document and
//                  video blocks (src/cms/dokument.js, src/cms/video.js, A18,
//                  finished on the site by src/components/Body.astro):
//                  .prose .bild, .dokument and .video in src/styles/global.css
//
// Things the site finds by looking the other way, such as a project's cases,
// news and steering group, are not in the CMS's data; the preview says where
// they will be.
//
// The settings files (startsida, meny, sidfot) hold both languages, so their
// previews show the Swedish version and the English one below it. The LABS page
// (A20) is shown in the language being edited, like the list pages. The home
// page and the LABS page fetch news, projects and publications through the CMS
// (getCollection), the one exception to "nothing is fetched".
//
// The site's texts, closed lists and editable lists come from
// /admin/preview-data.js (window.ADOPTICUM_PREVIEW), built from the same
// sources as the site. Linked content (project, contact person, sub-pages) is
// shown as far as the CMS provides it (fieldsMetaData); nothing is fetched.
// npm run test:cms checks that every content type has a preview, and
// npm run test:cms-preview renders every preview with the example content.

import { bodyImageComponent } from './bild.js';
import { bodyDocumentComponent, documentType } from './dokument.js';
import { bodyVideoComponent } from './video.js';

/** Content types with their own preview. Every collection in the CMS must be here. */
export const previewCollections = ['sidor', 'tjanster', 'nyheter', 'case', 'projekt', 'sensorer', 'personer', 'publikationer'];

/**
 * The list pages (A16): files in the collection Översiktssidor, one per
 * language. The CMS looks a file's preview up by the file's name, so these are the names.
 */
export const previewListPages = ['listsida-tjanster', 'listsida-case', 'listsida-projekt', 'listsida-nyheter'];

/**
 * Settings files with their own preview (A14), with both languages side by side.
 * The others keep the CMS's own preview.
 */
export const previewSettings = ['startsida', 'meny', 'sidfot'];

/**
 * The files in the collection Översiktssidor (A20), in the order of the CMS:
 * the home page, the list pages and Adopticum LABS. Each has its own preview.
 */
export const previewOverviewPages = ['startsida', 'listsida-case', 'listsida-tjanster', 'labs', 'listsida-projekt', 'listsida-nyheter'];

/** Texts that belong to the preview itself, not to the site. Editors read them, so they are in Swedish. */
const chrome = {
  cards: 'Så här ser kortet ut i listor och på startsidan',
  list: 'Så här ser posten ut i listan',
  noTitle: 'Rubrik saknas',
  form: (name) => `Här visas formuläret ${name} på webbplatsen.`,
  forms: { foretag: 'Företag', student: 'Studenter och jobb' },
  staffNone: 'Ingen vald under Personal i ordning, så avsnittet med kontaktpersoner visas inte på webbplatsen.',
  projectRelations:
    'Här visas på webbplatsen projektets delprojekt (case av typen förstudie eller prototyp) och dess nyheter: de poster som pekar på projektet.',
  listBelow: 'Här, under inledningen, visas alla poster i avsnittet på webbplatsen.',
  missing: (id) => `${id} (visas med uppgifterna från den posten på webbplatsen)`,
  langs: { sv: 'Svenska', en: 'Engelska' },
  wide: 'Bred skärm',
  narrowClosed: 'Smal skärm, menyn hopfälld',
  narrowOpen: 'Smal skärm, menyn utfälld',
  narrowNote: 'På webbplatsen fälls menyn ihop när den inte får plats på en rad bredvid logotypen.',
  tooMany: (count, max) => `Menyn har ${count} punkter. Högst ${max} är tillåtna, så bygget stoppar tills några tas bort.`,
  targets: 'Vart länkarna leder',
  noLinks: 'Inga länkar än.',
  social: 'Länkarna till sociala medier (under Webbplats) visas här.',
  newsLoading: 'Hämtar de senaste nyheterna …',
  newsError: 'Nyheterna kunde inte hämtas. På webbplatsen visas de senaste här.',
  newsSwedish: 'CMS:et gav bara de svenska nyheterna. På den engelska startsidan visas de engelska.',
  newsNone: 'Det finns inga nyheter än, så avsnittet visas inte på webbplatsen.',
  casesNone: 'Inga case valda, så avsnittet visas inte på webbplatsen.',
  labsShared: 'Avsnitten och undersidorna väljs på svenska och gäller båda språken. Rubrikerna står på båda språken där.',
  loading: 'Hämtar posterna …',
  loadError: 'Posterna kunde inte hämtas. På webbplatsen visas de här.',
  emptySection: 'Inget att visa än, så avsnittet visas inte på webbplatsen.',
  target: (link) => {
    if (!link?.type) return 'Inget mål valt';
    if (link.type === 'avsnitt') return `Avsnitt: ${link.section ?? 'inget valt'}`;
    if (link.type === 'sida') return `Sida: ${String(link.page ?? '').replace(/^(sv|en)\//, '') || 'ingen vald'}`;
    return `Extern länk: ${link.url ?? ''}`;
  },
};

/**
 * The preview components, one per content type and settings file.
 * @param {Function} h React's createElement (or a stand-in in the tests).
 * @param {object} site window.ADOPTICUM_PREVIEW: { ui, taxonomy, lists, limits, contactPage, logo }.
 * @param {object} hooks React's useState and useEffect, for the news on the home page.
 */
export function createPreviews(h, site, hooks = {}) {
  // ---- Reading the entry --------------------------------------------------

  const toJS = (value) => (value && typeof value.toJS === 'function' ? value.toJS() : value);
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  const idLabel = (id) => String(id ?? '').replace(/^(sv|en)\//, '');

  /**
   * Everything a preview needs from the CMS props, as plain values. The settings
   * files hold both languages side by side, so their previews pass the language.
   */
  function read(props, forLang) {
    const d = toJS(props.entry.getIn(['data'])) ?? {};
    const i18n = toJS(props.entry.getIn(['i18n'])) ?? {};
    // The hidden lang field says which language is shown; i18n holds the other languages.
    const lang = forLang ?? (d.lang === 'sv' || d.lang === 'en' ? d.lang : 'sv' in i18n ? 'en' : 'sv');
    const t = (key) => site.ui[lang]?.[key] ?? site.ui.sv[key] ?? key;
    const label = (labels, key) => labels?.[key]?.[lang] ?? key ?? '';
    const listLabel = (list, key) => site.lists[list]?.find((item) => item.key === key)?.[lang] ?? key ?? '';
    /** The URL the CMS shows an image with, also for images not saved yet. */
    const asset = (path) => {
      if (!text(path)) return undefined;
      const found = props.getAsset?.(path);
      return found ? String(found) : path;
    };
    /**
     * A linked entry's fields (flattened, e.g. "photo.src"), or undefined if the CMS
     * doesn't have them. `field` is a field name, or the path of field names to a
     * field inside objects and lists, e.g. ['sections', 'cases'].
     */
    const linked = (field, collection, id) => {
      if (!id) return undefined;
      const data = toJS(props.fieldsMetaData?.getIn?.([...[field].flat(), collection, id]));
      return data && typeof data === 'object' ? data : undefined;
    };
    const body = () => props.widgetFor?.('body') ?? null;
    // The entry's id as on the site ("sv/kontakt"), from its file path; empty for a new entry.
    const path = String(toJS(props.entry.getIn(['path'])) ?? '');
    const id = path.match(/(?:^|\/)((?:sv|en)\/[^/]+)\.mdx?$/)?.[1] ?? '';
    return { d, i18n, lang, t, label, listLabel, asset, linked, body, id };
  }

  const formatDate = (value, lang) => {
    const date = value instanceof Date ? value : new Date(value);
    if (!value || Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString(lang === 'sv' ? 'sv-SE' : 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };
  const isoDate = (value) => {
    const date = value instanceof Date ? value : new Date(value);
    return !value || Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
  };
  const list = (value) => (Array.isArray(toJS(value)) ? toJS(value) : []);
  /** Text split into paragraphs on blank lines: paragraphs() in src/lib/site.ts. */
  const paragraphs = (value) =>
    text(value)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

  // Events (A18): as src/lib/event.ts. The CMS writes Swedish time, 2026-12-15T09:00.
  const isEventTime = (value) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text(value));
  const eventDay = (value, lang) => {
    const [y, m, d] = value.slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === 'sv' ? 'sv-SE' : 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };
  const eventClock = (value, lang) => (lang === 'sv' ? value.slice(11).replace(':', '.') : value.slice(11));
  const eventAt = (value, lang) => (lang === 'sv' ? `${eventDay(value, lang)} kl. ${eventClock(value, lang)}` : `${eventDay(value, lang)}, ${eventClock(value, lang)}`);
  function formatEventTime(event, lang) {
    if (!isEventTime(event.start)) return '';
    if (!isEventTime(event.end)) return eventAt(event.start, lang);
    if (event.end.slice(0, 10) === event.start.slice(0, 10)) return `${eventAt(event.start, lang)}–${eventClock(event.end, lang)}`;
    return `${eventAt(event.start, lang)} – ${eventAt(event.end, lang)}`;
  }
  function formatEventPlace(r, event) {
    if (text(event.place) && event.online) return r.t('news.eventPlaceAndOnline').replace('{place}', event.place);
    return text(event.place) || (event.online ? r.t('news.eventOnline') : '');
  }

  // ---- Shared parts (PageHeader, Card, PersonCard, RelatedBlock ...) --------

  function Root(collection, lang, ...children) {
    return h('div', { className: `cms-preview cms-preview--${collection}`, lang }, ...children);
  }

  function ExampleBanner(r) {
    return h('p', { className: 'example-banner', role: 'note' }, r.t('example.banner'));
  }

  function PageHeader(r, { title, eyebrow, summary, top }, ...children) {
    return h(
      'div',
      { className: 'page-header' },
      h(
        'div',
        { className: 'container' },
        r.d.example ? ExampleBanner(r) : null,
        top ?? null,
        text(eyebrow) ? h('p', { className: 'eyebrow' }, eyebrow) : null,
        h('h1', null, text(title) || h('span', { className: 'cms-preview-missing' }, chrome.noTitle)),
        text(summary) ? h('p', { className: 'lead' }, summary) : null,
        ...children,
      ),
    );
  }

  /** Breadcrumb.astro: Start, the steps between (labels) and the current page. Links lead nowhere. */
  function Breadcrumb(r, trail, current) {
    return h(
      'nav',
      { className: 'breadcrumb', 'aria-label': r.t('breadcrumb.label') },
      h(
        'ol',
        null,
        h('li', null, h('a', null, r.t('breadcrumb.home'))),
        ...trail.map((label, i) => h('li', { key: i }, h('a', null, label))),
        h('li', { 'aria-current': 'page' }, current),
      ),
    );
  }

  // How a page image is shown, and where it is cropped (A15): as src/content/taxonomy.ts.
  const focusPositions = { mitten: 'center', overkant: 'top', nederkant: 'bottom' };
  const displayOf = (image) => (['bred', 'liten', 'beskuren'].includes(image?.display) ? image.display : 'bred');
  const focusPosition = (focus) => focusPositions[focus] ?? 'center';

  /** A card in a list. Links lead nowhere in the preview. */
  function Card({ title, image, focus, meta, body, tags = [], headingLevel = 3, key }) {
    return h(
      'article',
      { className: 'card', key },
      image ? h('img', { className: 'card-image', src: image, alt: '', style: { objectPosition: focusPosition(focus) } }) : null,
      text(meta) ? h('p', { className: 'meta' }, meta) : null,
      h(`h${headingLevel}`, { className: 'title' }, h('a', null, text(title) || chrome.noTitle)),
      text(body) ? h('p', { className: 'text' }, body) : null,
      tags.filter(Boolean).length > 0
        ? h('ul', { className: 'tags' }, ...tags.filter(Boolean).map((tag, i) => h('li', { className: 'tag', key: i }, tag)))
        : null,
    );
  }

  function CardGrid(min, ...cards) {
    return h('div', { className: 'card-grid', style: { '--card-min': min ?? '18rem' } }, ...cards);
  }

  /** The card below the page, as in lists and on the home page. */
  function CardSection(card) {
    return h(
      'section',
      { className: 'cms-preview-cards container' },
      h('p', { className: 'cms-preview-label' }, chrome.cards),
      CardGrid(undefined, card),
    );
  }

  /** A person, from the entry itself or from a linked entry's flattened fields. */
  function PersonCard(r, person, headingLevel = 3) {
    const photo = r.asset(person.photo?.src ?? person['photo.src']);
    const photoAlt = person.photo?.alt ?? person['photo.alt'] ?? '';
    return h(
      'article',
      { className: 'person' },
      photo ? h('img', { className: 'photo', src: photo, alt: photoAlt }) : null,
      h(
        'div',
        null,
        h(`h${headingLevel}`, { className: 'name' }, text(person.name) || chrome.noTitle),
        text(person.role) ? h('p', { className: 'role' }, person.role) : null,
        text(person.specialty) ? h('p', { className: 'specialty' }, person.specialty) : null,
        text(person.email)
          ? h(
              'p',
              { className: 'email' },
              h('span', { className: 'visually-hidden' }, `${r.t('person.email')}: `),
              h('a', null, person.email),
            )
          : null,
        text(person.phone)
          ? h(
              'p',
              { className: 'phone' },
              h('span', { className: 'visually-hidden' }, `${r.t('person.phone')}: `),
              h('a', null, person.phone),
            )
          : null,
      ),
    );
  }


  /** Documents to download: DocumentList.astro (A18). The size is read from the file by the build. */
  function DocumentList(r, documents) {
    const items = list(documents).filter((d) => text(d?.title));
    if (items.length === 0) return null;
    return h(
      'ul',
      { className: 'documents' },
      ...items.map((d, i) => {
        const language =
          d.language && d.language !== r.lang
            ? r.t('document.in').replace('{language}', r.label(site.taxonomy.documentLanguages, d.language))
            : '';
        const note = [documentType(d.file), language].filter(Boolean).join(', ');
        return h('li', { key: i }, h('a', null, d.title, note ? ' ' : null, note ? h('span', { className: 'document-note' }, `(${note})`) : null));
      }),
    );
  }

  /** Where a publication is, as publicationLink() in src/lib/documents.ts: "PDF" (the size is added by the build) or "zenodo.org". */
  function publicationNote(p) {
    const type = p.source?.type ?? p['source.type'];
    if (type === 'fil') return documentType(p.source?.file ?? p['source.file']);
    try {
      return new URL(p.source?.url ?? p['source.url']).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }

  /** One publication: PublicationItem.astro. */
  function PublicationItem(r, p, key) {
    const authors = list(p.authors).filter((a) => text(a));
    const note = publicationNote(p);
    return h(
      'li',
      { className: 'publication', key },
      h('p', { className: 'meta' }, [p.year, p.type ? r.label(site.taxonomy.publicationTypes, p.type) : ''].filter(Boolean).join(' · ')),
      h('p', { className: 'title' }, h('a', null, text(p.title) || chrome.noTitle), note ? ' ' : null, note ? h('span', { className: 'source' }, `(${note})`) : null),
      authors.length > 0 ? h('p', { className: 'authors' }, authors.join(', ')) : null,
      text(p.summary) ? h('p', null, p.summary) : null,
    );
  }

  /** A linked person, or a placeholder with the id when the CMS has no details. */
  function LinkedPerson(r, field, id) {
    if (!id) return null;
    const person = r.linked(field, 'personer', id);
    return person ? PersonCard(r, person) : h('p', { className: 'cms-preview-missing' }, chrome.missing(idLabel(id)));
  }

  /**
   * The staff on the contact page (A21): the people in the list, in its order, as
   * the CMS gives them. The list is kept on the Swedish entry. Only these are
   * shown on the site; with an empty list the section is left out, and a note
   * says so.
   */
  function Staff(r) {
    const ids = list(r.d.staff).length > 0 ? list(r.d.staff) : list(r.i18n.sv?.data?.staff);
    if (!ids.length) return h('p', { className: 'cms-preview-note' }, chrome.staffNone);
    return h('section', { className: 'people' }, h('h2', null, r.t('contact.people')), CardGrid('20rem', ...ids.map((id) => LinkedPerson(r, 'staff', id))));
  }

  function ContactButton(r) {
    return h('a', { className: 'button' }, r.t('cta.contact'));
  }

  /** Related project and contact after news and cases. */
  function RelatedBlock(r, { projectField, projectId, contactField, contactId }) {
    const project = projectId ? r.linked(projectField, 'projekt', projectId) ?? { name: idLabel(projectId) } : undefined;
    return h(
      'aside',
      { className: 'related' },
      h('h2', null, r.t('related.title')),
      h(
        'div',
        { className: 'cols' },
        project
          ? h(
              'div',
              null,
              h('p', { className: 'eyebrow' }, r.t('related.project')),
              h('p', { className: 'project' }, h('a', null, project.name)),
              text(project.summary) ? h('p', null, project.summary) : null,
            )
          : null,
        h(
          'div',
          null,
          h('p', { className: 'eyebrow' }, r.t('related.contact')),
          contactId ? LinkedPerson(r, contactField, contactId) : null,
          h('p', { className: 'cta' }, ContactButton(r)),
        ),
      ),
    );
  }

  const Prose = (r, ...extra) => h('div', { className: 'prose' }, r.body(), ...extra);
  /** The text column with the page image first (news, sensors). */
  const ProseWithImage = (r, image, ...extra) => h('div', { className: 'prose' }, PageImage(r, image), r.body(), ...extra);
  /**
   * The image on a page: PageImage.astro (A15). The site knows the proportions when
   * it builds; here they are read from the image once it has loaded.
   */
  const PageImage = (r, image) => {
    const src = r.asset(image?.src);
    if (!src) return null;
    const display = displayOf(image);
    const setRatio = (img) => {
      if (!img) return;
      const apply = () => img.naturalHeight && img.style.setProperty('--ratio', String(img.naturalWidth / img.naturalHeight));
      if (img.complete) apply();
      else img.addEventListener('load', apply, { once: true });
    };
    return h('img', {
      className: `page-image page-image--${display}`,
      src,
      alt: image?.alt ?? '',
      ref: setRatio,
      style: { objectPosition: focusPosition(image?.focus) },
    });
  };
  /** Whether the image is shown small beside the text: then it goes inside the text column. */
  const isSmall = (image) => displayOf(image) === 'liten';

  // ---- One preview per content type ----------------------------------------

  /** General page: GeneralPage.astro. */
  function sidor(props) {
    const r = read(props);
    const { d } = r;
    // Sub-pages are chosen on the Swedish version and apply to both languages.
    const subpageIds = list(d.subpages).length > 0 ? list(d.subpages) : list(r.i18n.sv?.data?.subpages);
    const subpages = subpageIds.map((id) => r.linked('subpages', 'sidor', id) ?? { title: idLabel(id) });
    return Root(
      'sidor',
      r.lang,
      PageHeader(r, { title: d.title, summary: d.summary }),
      h(
        'div',
        { className: 'container body' },
        h(
          'div',
          { className: 'main' },
          isSmall(d.image) ? null : PageImage(r, d.image),
          isSmall(d.image) ? ProseWithImage(r, d.image) : Prose(r),
          subpages.length > 0
            ? h(
                'section',
                { className: 'subpages' },
                h('h2', null, r.t('subpages.heading')),
                CardGrid(
                  undefined,
                  ...subpages.map((page, i) =>
                    Card({
                      key: i,
                      title: page.title,
                      body: page.summary,
                      image: r.asset(page['image.src'] ?? page.image?.src),
                      focus: page['image.focus'] ?? page.image?.focus,
                    }),
                  ),
                ),
              )
            : null,
          d.form ? h('p', { className: 'cms-preview-note' }, chrome.form(chrome.forms[d.form] ?? d.form)) : null,
          Object.values(site.contactPage ?? {}).includes(r.id) ? Staff(r) : null,
        ),
      ),
      CardSection(Card({ title: d.title, body: d.summary, image: r.asset(d.image?.src), focus: d.image?.focus })),
    );
  }

  /** Service: ServicePage.astro, card from ServiceList.astro. */
  function tjanster(props) {
    const r = read(props);
    const { d } = r;
    const audience = d.audience ? `${r.t('service.audience')}: ${r.label(site.taxonomy.audiences, d.audience).toLowerCase()}` : '';
    const cases = list(d.relatedCases).map((id) => r.linked('relatedCases', 'case', id) ?? { title: idLabel(id) });
    // As on the site: only ongoing projects (a project the CMS has no details for is shown).
    const funding = list(d.projects)
      .map((id) => r.linked('projects', 'projekt', id) ?? { name: idLabel(id) })
      .filter((p) => !p.status || p.status === 'pagaende');
    const [fundingBefore, fundingAfter] = r.t('service.fundingText').split('{project}');
    return Root(
      'tjanster',
      r.lang,
      PageHeader(r, { title: d.title, summary: d.summary, eyebrow: audience }),
      h(
        'div',
        { className: 'container layout' },
        Prose(r),
        h(
          'aside',
          { className: 'side' },
          funding.length > 0
            ? h(
                'section',
                null,
                h('h2', null, r.t('service.funding')),
                h(
                  'p',
                  null,
                  fundingBefore,
                  ...funding.flatMap((p, i) => [
                    i > 0 ? (i === funding.length - 1 ? ` ${r.t('service.fundingOr')} ` : ', ') : null,
                    h('a', { key: i }, p.name),
                  ]),
                  fundingAfter ?? '',
                ),
              )
            : null,
          text(d.terms) ? h('section', null, h('h2', null, r.t('service.terms')), h('p', null, d.terms)) : null,
          h(
            'section',
            null,
            h('h2', null, r.t('service.contact')),
            LinkedPerson(r, 'contact', d.contact),
            h('p', { className: 'cta' }, ContactButton(r)),
          ),
        ),
      ),
      cases.length > 0
        ? h(
            'section',
            { className: 'container cases' },
            h('h2', null, r.t('service.cases')),
            CardGrid(undefined, ...cases.map((c, i) => Card({ key: i, title: c.title, body: c.summary }))),
          )
        : null,
      CardSection(Card({ title: d.title, meta: audience, body: d.summary, headingLevel: 2 })),
    );
  }

  /** News item: NewsPage.astro, card from NewsList.astro. */
  function nyheter(props) {
    const r = read(props);
    const { d } = r;
    const category = d.category ? r.listLabel('newsCategories', d.category) : '';
    const date = formatDate(d.date, r.lang);
    const tags = list(d.tags).map((key) => r.listLabel('newsTags', key));
    const event = d.event && typeof d.event === 'object' && isEventTime(d.event.start) ? d.event : undefined;
    return Root(
      'nyheter',
      r.lang,
      PageHeader(
        r,
        { title: d.title, summary: d.summary, eyebrow: category },
        date ? h('p', { className: 'date' }, h('time', { dateTime: isoDate(d.date) }, date)) : null,
      ),
      h(
        'div',
        { className: 'container body' },
        h(
          'div',
          { className: 'prose' },
          event
            ? h(
                'section',
                { className: 'event' },
                h('h2', null, r.t('news.event')),
                h(
                  'dl',
                  null,
                  h('dt', null, r.t('news.eventWhen')),
                  h('dd', null, formatEventTime(event, r.lang)),
                  h('dt', null, r.t('news.eventWhere')),
                  h('dd', null, formatEventPlace(r, event)),
                ),
                text(event.registration) ? h('p', { className: 'register' }, h('a', { className: 'button' }, r.t('news.eventRegister'))) : null,
              )
            : null,
          PageImage(r, d.image),
          r.body(),
          tags.length > 0 ? h('h2', { className: 'visually-hidden' }, r.t('news.tags')) : null,
          tags.length > 0 ? h('ul', { className: 'tags' }, ...tags.map((tag, i) => h('li', { className: 'tag', key: i }, tag))) : null,
        ),
        RelatedBlock(r, { projectField: 'project', projectId: d.project, contactField: 'contact', contactId: d.contact }),
      ),
      CardSection(Card({ title: d.title, meta: [date, category].filter(Boolean).join(' · '), body: d.summary, headingLevel: 2 })),
    );
  }

  /** Case: CasePage.astro, card from CaseList.astro. */
  function caseEntry(props) {
    const r = read(props);
    const { d } = r;
    // The company is named only with approval, as on the site.
    const company = d.companyNameApproved ? text(d.companyName) : '';
    const tags = [d.industry ? r.listLabel('industries', d.industry) : '', ...list(d.technology).map((k) => r.listLabel('technologies', k))];
    const step = (key, value) => h('section', null, h('h2', null, r.t(key)), h('p', null, value ?? ''));
    const meta = caseMeta(r, d);
    // The logo, like the name, only with approval.
    const logo = d.companyNameApproved ? r.asset(d.companyLogo?.src) : undefined;
    return Root(
      'case',
      r.lang,
      PageHeader(
        r,
        { title: d.title, summary: d.summary, eyebrow: company || r.t('section.case') },
        meta ? h('p', { className: 'case-meta' }, meta) : null,
        logo ? h('img', { className: 'company-logo', src: logo, alt: d.companyLogo?.alt ?? '', height: 64 }) : null,
        tags.filter(Boolean).length > 0
          ? h('ul', { className: 'tags' }, ...tags.filter(Boolean).map((tag, i) => h('li', { className: 'tag', key: i }, tag)))
          : null,
      ),
      h(
        'div',
        { className: 'container body' },
        h(
          'div',
          { className: 'intro' },
          PageImage(r, d.image),
          h('div', { className: 'steps' }, step('case.problem', d.problem), step('case.solution', d.solution), step('case.result', d.result)),
        ),
        text(d.quote?.text)
          ? h(
              'figure',
              { className: 'quote' },
              h('blockquote', null, h('p', null, d.quote.text)),
              h('figcaption', null, d.quote.by ?? ''),
            )
          : null,
        Prose(r),
        // A case's contact comes from its project, which the CMS doesn't provide here.
        RelatedBlock(r, { projectField: 'project', projectId: d.project }),
      ),
      CardSection(Card({ title: d.title, meta, body: d.summary, tags, headingLevel: 2 })),
    );
  }

  /** A case's type and year, "Förstudie och prototyp · 2015" (A18). */
  const caseMeta = (r, c) => [c.type ? r.label(site.taxonomy.caseTypes, c.type) : '', c.year ?? ''].filter(Boolean).join(' · ');

  /** Project: ProjectPage.astro, card from ProjectList.astro. */
  function projekt(props) {
    const r = read(props);
    const { d } = r;
    const funders = list(d.funders).filter((f) => text(f));
    const period = [formatDate(d.start, r.lang), formatDate(d.end, r.lang)].filter(Boolean).join(' – ');
    const links = list(d.links).filter((l) => text(l?.label));
    const publications = list(d.publications).map((id) => r.linked('publications', 'publikationer', id) ?? { title: idLabel(id) });
    const logos = list(d.logos).map((logo) => ({ src: r.asset(logo?.src), alt: logo?.alt ?? '' })).filter((logo) => logo.src);
    const partners = list(d.partners).filter((p) => text(p?.name));
    const companies = d.forCompanies && typeof d.forCompanies === 'object' && text(d.forCompanies.text) ? d.forCompanies : undefined;
    return Root(
      'projekt',
      r.lang,
      PageHeader(r, { title: d.name, summary: d.summary, eyebrow: r.t('section.projekt') }),
      h(
        'div',
        { className: 'container layout' },
        h(
          'div',
          { className: 'main' },
          Prose(r),
          companies
            ? h(
                'section',
                { className: 'for-companies' },
                h('h2', null, r.t('project.forCompanies')),
                ...paragraphs(companies.text).map((p, i) => h('p', { key: `t${i}` }, p)),
                text(companies.terms) ? h('h3', null, r.t('project.terms')) : null,
                ...paragraphs(companies.terms).map((p, i) => h('p', { key: `v${i}` }, p)),
                list(companies.documents).some((doc) => text(doc?.title)) ? h('h3', null, r.t('project.documents')) : null,
                DocumentList(r, companies.documents),
                companies.contact ? h('h3', null, r.t('project.contact')) : null,
                LinkedPerson(r, ['forCompanies', 'contact'], companies.contact),
              )
            : null,
          h('p', { className: 'cms-preview-note' }, chrome.projectRelations),
          links.length > 0
            ? h(
                'section',
                { className: 'prose' },
                h('h2', null, r.t('project.links')),
                h('ul', null, ...links.map((l, i) => h('li', { key: i }, h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.label)))),
              )
            : null,
          publications.length > 0
            ? h(
                'section',
                { className: 'prose' },
                h('h2', null, r.t('project.publications')),
                h(
                  'ul',
                  null,
                  ...publications.map((p, i) => {
                    const details = [p.year, p.type ? r.label(site.taxonomy.publicationTypes, p.type).toLowerCase() : '', publicationNote(p)].filter(Boolean);
                    return h('li', { key: i }, h('a', null, p.title), details.length > 0 ? ` (${details.join(', ')})` : '');
                  }),
                ),
              )
            : null,
        ),
        h(
          'aside',
          { className: 'facts' },
          h(
            'dl',
            null,
            h('dt', null, r.t('project.status')),
            h('dd', null, d.status ? r.label(site.taxonomy.projectStatuses, d.status) : ''),
            h('dt', null, r.t('project.funders')),
            ...funders.map((f, i) => h('dd', { key: i }, f)),
            text(d.programme) ? h('dt', null, r.t('project.programme')) : null,
            text(d.programme) ? h('dd', null, d.programme) : null,
            period ? h('dt', null, r.t('project.period')) : null,
            period ? h('dd', null, period) : null,
            partners.length > 0 ? h('dt', null, r.t('project.partners')) : null,
            ...partners.map((p, i) => h('dd', { key: `p${i}` }, text(p.url) ? h('a', null, p.name) : p.name)),
          ),
          logos.length > 0
            ? h('ul', { className: 'logos' }, ...logos.map((logo, i) => h('li', { key: i }, h('img', { src: logo.src, alt: logo.alt, height: 64 }))))
            : null,
          d.contact ? h('h2', { className: 'contact-title' }, r.t('project.contact')) : null,
          LinkedPerson(r, 'contact', d.contact),
        ),
      ),
      CardSection(Card({ title: d.name, body: d.summary, meta: funders.join(', ') })),
    );
  }

  /** Sensor: SensorPage.astro, card from SensorList.astro. */
  function sensorer(props) {
    const r = read(props);
    const { d } = r;
    const facts = list(d.facts).filter((f) => text(f?.label));
    const type = d.type ? r.listLabel('sensorTypes', d.type) : '';
    const meta = [type, text(d.manufacturer)].filter(Boolean).join(' · ');
    const documents = DocumentList(r, d.documents);
    return Root(
      'sensorer',
      r.lang,
      // As on the site: the breadcrumb goes through Adopticum LABS and the sensor library (A19).
      PageHeader(r, {
        title: d.name,
        summary: d.summary,
        top: Breadcrumb(r, [r.t('labs.name'), r.t('section.sensorer')], text(d.name) || chrome.noTitle),
      }),
      h(
        'div',
        { className: 'container layout' },
        ProseWithImage(r, d.image),
        h(
          'aside',
          { className: 'facts' },
          h('h2', null, r.t('sensor.facts')),
          h(
            'dl',
            null,
            h('dt', null, r.t('sensor.type')),
            h('dd', null, type),
            text(d.manufacturer) ? h('dt', null, r.t('sensor.manufacturer')) : null,
            text(d.manufacturer) ? h('dd', null, d.manufacturer) : null,
            ...facts.flatMap((f, i) => [h('dt', { key: `t${i}` }, f.label), h('dd', { key: `d${i}` }, f.value ?? '')]),
          ),
          documents ? h('div', { className: 'sensor-documents' }, h('h3', null, r.t('sensor.documents')), documents) : null,
          d.lendable ? h('div', { className: 'lend' }, h('p', null, r.t('sensor.lendable')), ContactButton(r)) : null,
        ),
      ),
      CardSection(
        Card({ title: d.name, meta, body: d.summary, tags: d.lendable ? [r.t('sensor.lendable')] : [], headingLevel: 2 }),
      ),
    );
  }

  /** Person: PersonCard.astro, as in PeopleList.astro. */
  function personer(props) {
    const r = read(props);
    const { d } = r;
    return Root(
      'personer',
      r.lang,
      h(
        'div',
        { className: 'container body' },
        r.d.example ? ExampleBanner(r) : null,
        h('p', { className: 'cms-preview-label' }, chrome.list),
        CardGrid('20rem', PersonCard(r, d, 2)),
      ),
    );
  }

  /** Publication: one item in PublicationList.astro. Publications have no language; shown in Swedish. */
  function publikationer(props) {
    const r = read(props);
    return Root(
      'publikationer',
      r.lang,
      h(
        'div',
        { className: 'container body' },
        r.d.example ? ExampleBanner(r) : null,
        h('p', { className: 'cms-preview-label' }, chrome.list),
        h('ul', { className: 'publications' }, PublicationItem(r, r.d)),
      ),
    );
  }

  // ---- List pages (A16) -----------------------------------------------------

  /** The featured entry, as in Feature.astro. Links lead nowhere in the preview. */
  function Feature(r, { title, meta, body, image, focus, logo }) {
    const media = image || logo;
    return h(
      'section',
      { className: `feature${media ? ' has-media' : ''}` },
      image ? h('img', { className: 'feature-image', src: image, alt: '', style: { objectPosition: focusPosition(focus) } }) : null,
      !image && logo ? h('div', { className: 'feature-logo' }, h('img', { src: logo, alt: '' })) : null,
      h(
        'div',
        { className: 'feature-text' },
        h('p', { className: 'eyebrow' }, r.t('list.featured')),
        text(meta) ? h('p', { className: 'meta' }, meta) : null,
        h('h2', { className: 'title' }, h('a', null, text(title) || chrome.noTitle)),
        text(body) ? h('p', { className: 'text' }, body) : null,
      ),
    );
  }

  /** How each list page shows its featured entry: the linked entry's fields, as the CMS gives them. */
  const listPages = {
    tjanster: (r, e) => ({
      title: e.title,
      meta: e.audience ? `${r.t('service.audience')}: ${r.label(site.taxonomy.audiences, e.audience).toLowerCase()}` : '',
      body: e.summary,
    }),
    case: (r, e) => ({
      title: e.title,
      meta: [caseMeta(r, e), r.listLabel('industries', e.industry), ...list(e.technology).map((k) => r.listLabel('technologies', k))]
        .filter(Boolean)
        .join(' · '),
      body: e.summary,
      image: r.asset(e['image.src']),
      focus: e['image.focus'],
    }),
    projekt: (r, e) => ({
      title: e.name,
      meta: [e.status ? r.label(site.taxonomy.projectStatuses, e.status) : '', list(e.funders).join(', ')].filter(Boolean).join(' · '),
      body: e.summary,
      logo: r.asset(list(e.logos)[0]?.src ?? e['logos.0.src']),
    }),
    nyheter: (r, e) => ({
      title: e.title,
      meta: [formatDate(e.date, r.lang), e.category ? r.listLabel('newsCategories', e.category) : ''].filter(Boolean).join(' · '),
      body: e.summary,
      image: r.asset(e['image.src']),
      focus: e['image.focus'],
    }),
  };

  /**
   * A list page: the page header with the section's name and the summary, the
   * introduction and the featured entry. The list itself is not shown.
   */
  function listPage(collection) {
    return (props) => {
      const r = read(props);
      const { d } = r;
      const linked = d.featured ? r.linked('featured', collection, d.featured) : undefined;
      return Root(
        'listsidor',
        r.lang,
        PageHeader(r, { title: r.t(`section.${collection}`), summary: d.summary }),
        h(
          'div',
          { className: 'container body' },
          h('div', { className: 'prose list-intro' }, r.body()),
          d.featured
            ? linked
              ? Feature(r, listPages[collection](r, linked))
              : h('p', { className: 'cms-preview-missing' }, chrome.missing(idLabel(d.featured)))
            : null,
          h('p', { className: 'cms-preview-note' }, chrome.listBelow),
        ),
      );
    };
  }

  // ---- Settings files (A14): Swedish, then English -------------------------

  const langs = ['sv', 'en'];
  const both = (value, lang) => (value && typeof value === 'object' ? text(value[lang]) : '');

  /** One language of a settings preview, with its label. */
  function LangBlock(lang, ...children) {
    return h(
      'div',
      { className: 'cms-preview-lang', lang, key: lang },
      h('p', { className: 'cms-preview-lang-label container' }, chrome.langs[lang]),
      ...children,
    );
  }

  /** A link from the menu, the footer or the home page. It shows where it leads and goes nowhere. */
  function NavLink(link, lang, className) {
    return h('a', { className, title: chrome.target(link) }, both(link?.label, lang) || chrome.noTitle);
  }

  /** The logo, from Logo.astro. */
  function Logo(className) {
    const svg = String(site.logo ?? '').replace('class="logo"', `class="logo ${className}"`);
    return h('span', { className: 'cms-preview-logo', dangerouslySetInnerHTML: { __html: svg } });
  }

  /** Where each link leads, below the menu and the footer. */
  function Targets(links, lang) {
    return h(
      'div',
      { className: 'container cms-preview-targets' },
      h('p', { className: 'cms-preview-label' }, chrome.targets),
      links.length > 0
        ? h('ul', null, ...links.map((link, i) => h('li', { key: i }, `${both(link?.label, lang) || chrome.noTitle} → ${chrome.target(link)}`)))
        : h('p', null, chrome.noLinks),
    );
  }

  /** The header (Header.astro) in one state: 'wide', or folded on a narrow screen ('closed' or 'open'). */
  function Header(r, items, state) {
    const folded = state !== 'wide';
    return h(
      'header',
      { className: 'site-header' },
      h(
        'div',
        { className: 'container utility' },
        h(
          'form',
          { className: 'search', role: 'search', onSubmit: (e) => e.preventDefault() },
          h('label', { className: 'visually-hidden' }, r.t('search.field')),
          h('input', { type: 'search', readOnly: true, tabIndex: -1 }),
          h('button', { type: 'button', tabIndex: -1 }, r.t('search.button')),
        ),
        h('a', { className: 'lang' }, r.t('lang.other')),
      ),
      h(
        'div',
        { className: ['container inner', folded ? 'collapsed' : '', state === 'open' ? 'open' : ''].filter(Boolean).join(' ') },
        h('a', { className: 'home' }, h('span', { className: 'visually-hidden' }, r.t('logo.home')), Logo('header-logo')),
        h(
          'button',
          { className: 'nav-toggle', type: 'button', tabIndex: -1, 'aria-expanded': String(state === 'open') },
          h('span', { className: 'nav-toggle-icon', 'aria-hidden': 'true' }),
          r.t('nav.menu'),
        ),
        h('nav', { className: 'nav' }, h('ul', null, ...items.map((item, i) => h('li', { key: i }, NavLink(item, r.lang))))),
      ),
    );
  }

  /** Main menu: Header.astro. */
  function meny(props) {
    const items = list(read(props).d.items);
    const max = site.limits?.menuItems ?? 8;
    return Root(
      'meny',
      'sv',
      items.length > max ? h('p', { className: 'cms-preview-warning container' }, chrome.tooMany(items.length, max)) : null,
      ...langs.map((lang) => {
        const r = read(props, lang);
        return LangBlock(
          lang,
          h('p', { className: 'cms-preview-label container' }, chrome.wide),
          Header(r, items, 'wide'),
          h(
            'div',
            { className: 'container cms-preview-narrow' },
            h('div', null, h('p', { className: 'cms-preview-label' }, chrome.narrowClosed), h('div', { className: 'cms-preview-frame' }, Header(r, items, 'closed'))),
            h('div', null, h('p', { className: 'cms-preview-label' }, chrome.narrowOpen), h('div', { className: 'cms-preview-frame' }, Header(r, items, 'open'))),
          ),
          h('p', { className: 'container cms-preview-hint' }, chrome.narrowNote),
          Targets(items, lang),
        );
      }),
    );
  }

  /** Footer: Footer.astro. */
  function sidfot(props) {
    const { d } = read(props);
    const links = list(d.links);
    return Root(
      'sidfot',
      'sv',
      ...langs.map((lang) => {
        const r = read(props, lang);
        const lines = both(d.address, lang)
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
        return LangBlock(
          lang,
          h(
            'footer',
            { className: 'site-footer' },
            h(
              'div',
              { className: 'container inner' },
              h(
                'div',
                null,
                Logo('footer-logo'),
                h('p', { className: 'address' }, ...lines.flatMap((line, i) => (i === 0 ? [line] : [h('br', { key: `b${i}` }), line]))),
                both(d.contactText, lang) ? h('p', null, both(d.contactText, lang)) : null,
                ContactButton(r),
                h('p', { className: 'cms-preview-note social' }, chrome.social),
              ),
              links.length > 0
                ? h('nav', null, h('ul', null, ...links.map((link, i) => h('li', { key: i }, NavLink(link, lang)))))
                : null,
            ),
          ),
          Targets(links, lang),
        );
      }),
    );
  }

  // Entries fetched once per collection through the CMS and shared by every
  // preview that needs them: news on the home page and the LABS page, projects
  // and publications on the LABS page (A19).
  const fetched = {};
  function useCollection(props, name) {
    const state = (fetched[name] ??= { status: 'idle', entries: [], listeners: new Set() });
    const [, rerender] = hooks.useState ? hooks.useState(0) : [0, () => {}];
    const effect = hooks.useEffect ?? ((fn) => fn());
    effect(() => {
      if (state.status === 'done' || state.status === 'error') return undefined;
      const listener = () => rerender((n) => n + 1);
      state.listeners.add(listener);
      if (state.status === 'idle' && props.getCollection) {
        state.status = 'loading';
        props.getCollection(name).then(
          (entries) => {
            state.entries = (Array.isArray(entries) ? entries : [entries]).map((e) => toJS(e) ?? {});
            state.status = 'done';
            state.listeners.forEach((fn) => fn());
          },
          () => {
            state.status = 'error';
            state.listeners.forEach((fn) => fn());
          },
        );
      }
      return () => state.listeners.delete(listener);
    }, []);
    return state;
  }

  /**
   * Fetched entries in one language. The CMS gives each entry in Swedish with
   * the other languages under i18n; if no entry has English, the Swedish ones
   * are used.
   */
  function entriesFor(state, lang) {
    const swedish = state.entries.map((e) => e.data ?? {});
    const english = state.entries.map((e) => e.i18n?.en?.data).filter(Boolean);
    const fallback = lang === 'en' && english.length === 0;
    return { items: lang === 'en' && !fallback ? english : swedish, fallback };
  }
  /** News in one language, newest first. */
  function newsFor(state, lang) {
    const time = (d) => new Date(d?.date ?? 0).getTime() || 0;
    const { items, fallback } = entriesFor(state, lang);
    return { items: [...items].sort((a, b) => time(b) - time(a)), fallback };
  }

  /** Home page: HomePage.astro. */
  function startsida(props) {
    const latest = useCollection(props, 'nyheter'); // a hook: always called, before anything else
    const { d } = read(props);
    const sections = list(d.sections).filter((s) => s && s.visible !== false);
    return Root(
      'startsida',
      'sv',
      ...langs.map((lang) => {
        const r = read(props, lang);
        return LangBlock(
          lang,
          h(
            'div',
            { className: 'page-header large' },
            h(
              'div',
              { className: 'container' },
              h('h1', null, both(d.hero, lang) || h('span', { className: 'cms-preview-missing' }, chrome.noTitle)),
              h('p', { className: 'hero-cta' }, NavLink(d.button, lang, 'button')),
            ),
          ),
          ...sections.map((section, i) => homeSection(r, section, latest, i)),
        );
      }),
    );
  }

  function homeSection(r, section, latest, key) {
    const { lang } = r;
    const heading = both(section.heading, lang);
    const head = (allLink) =>
      h('div', { className: 'section-head' }, h('h2', null, heading), h('a', { title: chrome.target({ type: 'avsnitt', section: section.type }) }, both(allLink, lang)));
    switch (section.type) {
      case 'ingangar':
        return h(
          'section',
          { className: 'container entries', key },
          h('h2', { className: 'visually-hidden' }, heading),
          h(
            'ul',
            null,
            ...list(section.entries).map((e, i) =>
              h('li', { key: i }, h('h3', null, both(e?.title, lang)), h('p', null, both(e?.text, lang)), NavLink(e?.link, lang)),
            ),
          ),
        );
      case 'case': {
        const ids = list(section.cases);
        if (ids.length === 0) return h('p', { className: 'container cms-preview-note home-note', key }, chrome.casesNone);
        return h(
          'section',
          { className: 'container', key },
          head(section.allLink),
          CardGrid(
            undefined,
            ...ids.map((id, i) => {
              const c = r.linked(['sections', 'cases'], 'case', id) ?? { title: idLabel(id) };
              return Card({ key: i, title: c.title, body: c.summary, meta: c.industry ? r.listLabel('industries', c.industry) : '' });
            }),
          ),
        );
      }
      case 'nyheter': {
        if (latest.status === 'loading' || latest.status === 'idle') return h('p', { className: 'container cms-preview-note home-note', key }, chrome.newsLoading);
        if (latest.status === 'error') return h('p', { className: 'container cms-preview-note home-note', key }, chrome.newsError);
        const { items, fallback } = newsFor(latest, lang);
        const count = Math.min(Number(section.count) || 3, site.limits?.homeNews ?? 6);
        if (items.length === 0) return h('p', { className: 'container cms-preview-note home-note', key }, chrome.newsNone);
        return h(
          'section',
          { className: 'container', key },
          head(section.allLink),
          fallback ? h('p', { className: 'cms-preview-note' }, chrome.newsSwedish) : null,
          CardGrid(
            undefined,
            ...items.slice(0, count).map((n, i) =>
              Card({
                key: i,
                title: n.title,
                body: n.summary,
                meta: [formatDate(n.date, lang), n.category ? r.listLabel('newsCategories', n.category) : ''].filter(Boolean).join(' · '),
              }),
            ),
          ),
        );
      }
      case 'kontakt':
        return h(
          'section',
          { className: 'container', key },
          h('div', { className: 'contact' }, h('h2', null, heading), h('p', null, both(section.text, lang)), NavLink(section.button, lang, 'button')),
        );
      default:
        return null;
    }
  }

  // ---- Adopticum LABS (A19, A20): LabsPage.astro ------------------------------

  /** The collection each kind of featured entry comes from. */
  const labsKinds = { nyhet: 'nyheter', projekt: 'projekt', sensor: 'sensorer', sida: 'sidor', publikation: 'publikationer' };

  /**
   * Adopticum LABS in the language being edited: the page's own text and image,
   * then the sections. The sections and the sub-pages are kept in the Swedish
   * file and apply to both languages, so the English preview reads them from there.
   */
  function labs(props) {
    // Hooks: always called, in this order, before anything else.
    const fetchedNews = useCollection(props, 'nyheter');
    const fetchedProjects = useCollection(props, 'projekt');
    const fetchedPublications = useCollection(props, 'publikationer');
    const r = read(props);
    const { d } = r;
    const shared = (name) => (list(d[name]).length > 0 ? list(d[name]) : list(r.i18n.sv?.data?.[name]));
    const sections = shared('sections').filter((s) => s && s.visible !== false);
    const subpages = shared('subpages').map((id) => r.linked('subpages', 'sidor', id) ?? { title: idLabel(id) });
    const data = { news: fetchedNews, projects: fetchedProjects, publications: fetchedPublications, subpages };
    return Root(
      'labs',
      r.lang,
      PageHeader(r, { title: r.t('labs.name'), summary: d.summary }),
      h(
        'div',
        { className: 'container labs-body' },
        h(
          'div',
          { className: 'main' },
          isSmall(d.image) ? null : PageImage(r, d.image),
          isSmall(d.image) ? ProseWithImage(r, d.image) : Prose(r),
        ),
        r.lang === 'en' ? h('p', { className: 'cms-preview-note' }, chrome.labsShared) : null,
        ...sections.map((section, i) => labsSection(r, section, data, i)),
      ),
    );
  }

  function labsSection(r, section, data, key) {
    const { lang } = r;
    const allLink = both(section.allLink, lang);
    const wrap = (...children) =>
      h(
        'section',
        { className: 'labs-section', key },
        h('div', { className: 'section-head' }, h('h2', null, both(section.heading, lang)), allLink ? h('a', null, allLink) : null),
        ...children,
      );
    const note = (message) => h('p', { className: 'cms-preview-note' }, message);
    /** A section built from fetched entries: a note while loading, on failure, or when empty. */
    const fetchedSection = (state, items, render) => {
      if (state.status === 'loading' || state.status === 'idle') return wrap(note(chrome.loading));
      if (state.status === 'error') return wrap(note(chrome.loadError));
      if (items.length === 0) return wrap(note(chrome.emptySection));
      return wrap(render(items));
    };
    switch (section.type) {
      case 'utvalt': {
        const items = list(section.entries).filter((item) => item?.entry);
        if (items.length === 0) return wrap(note(chrome.emptySection));
        return wrap(
          CardGrid(
            undefined,
            ...items.map((item, i) => {
              const e = r.linked(['sections', 'entries', 'entry'], labsKinds[item.type], item.entry) ?? {};
              return Card({
                key: i,
                title: e.title ?? e.name ?? idLabel(item.entry),
                meta: r.t(`labs.kind.${item.type}`),
                body: e.summary,
                image: r.asset(e['image.src']),
                focus: e['image.focus'],
              });
            }),
          ),
        );
      }
      case 'teknik':
        if (data.subpages.length === 0) return wrap(note(chrome.emptySection));
        return wrap(
          CardGrid(
            undefined,
            ...data.subpages.map((page, i) =>
              Card({
                key: i,
                title: page.title,
                body: page.summary,
                image: r.asset(page['image.src'] ?? page.image?.src),
                focus: page['image.focus'] ?? page.image?.focus,
              }),
            ),
          ),
        );
      case 'sensorer': {
        const ids = list(section.sensors);
        if (ids.length === 0) return wrap(note(chrome.emptySection));
        return wrap(
          CardGrid(
            undefined,
            ...ids.map((id, i) => {
              const s = r.linked(['sections', 'sensors'], 'sensorer', id) ?? { name: idLabel(id) };
              const meta = [s.type ? r.listLabel('sensorTypes', s.type) : '', text(s.manufacturer)].filter(Boolean).join(' · ');
              return Card({ key: i, title: s.name, meta, body: s.summary });
            }),
          ),
        );
      }
      case 'nyheter': {
        const tags = list(section.tags);
        const count = Math.min(Number(section.count) || 3, site.limits?.labsNews ?? 6);
        const items = newsFor(data.news, lang)
          .items.filter((n) => list(n.tags).some((tag) => tags.includes(tag)))
          .slice(0, count);
        return fetchedSection(data.news, items, (news) =>
          CardGrid(
            undefined,
            ...news.map((n, i) =>
              Card({
                key: i,
                title: n.title,
                body: n.summary,
                meta: [formatDate(n.date, lang), n.category ? r.listLabel('newsCategories', n.category) : ''].filter(Boolean).join(' · '),
              }),
            ),
          ),
        );
      }
      case 'projekt': {
        const items = entriesFor(data.projects, lang).items.filter((p) => p.labs);
        return fetchedSection(data.projects, items, (projects) =>
          CardGrid(undefined, ...projects.map((p, i) => Card({ key: i, title: p.name, body: p.summary, meta: list(p.funders).join(', ') }))),
        );
      }
      case 'publikationer': {
        const count = Math.min(Number(section.count) || 3, site.limits?.labsPublications ?? 6);
        const items = data.publications.entries
          .map((e) => e.data ?? {})
          .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || String(a.title ?? '').localeCompare(String(b.title ?? ''), lang))
          .slice(0, count);
        return fetchedSection(data.publications, items, (publications) =>
          h('ul', { className: 'publications' }, ...publications.map((p, i) => PublicationItem(r, p, i))),
        );
      }
      default:
        return null;
    }
  }

  return {
    sidor,
    tjanster,
    nyheter,
    case: caseEntry,
    projekt,
    sensorer,
    personer,
    publikationer,
    startsida,
    labs,
    meny,
    sidfot,
    'listsida-tjanster': listPage('tjanster'),
    'listsida-case': listPage('case'),
    'listsida-projekt': listPage('projekt'),
    'listsida-nyheter': listPage('nyheter'),
  };
}

// ---- Registration in the CMS ---------------------------------------------------

if (typeof window !== 'undefined' && window.CMS && window.ADOPTICUM_PREVIEW) {
  const CMS = window.CMS;
  const React = CMS.React;
  const h = React?.createElement ?? window.h;
  const previews = createPreviews(h, window.ADOPTICUM_PREVIEW, { useState: React?.useState, useEffect: React?.useEffect });
  // The site's fonts and colours in every preview, settings included.
  CMS.registerPreviewStyle('/admin/preview.css');
  // The image block in body text (A17), in place of the built-in image button,
  // and the document and video blocks (A18).
  CMS.registerEditorComponent(bodyImageComponent(document));
  CMS.registerEditorComponent(bodyDocumentComponent(document));
  CMS.registerEditorComponent(bodyVideoComponent(document));
  for (const name of new Set([...previewCollections, ...previewSettings, ...previewOverviewPages])) CMS.registerPreviewTemplate(name, previews[name]);
}
