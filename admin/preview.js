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
//   publikationer  src/components/templates/PublicationList.astro
//   shared         src/components/PageHeader.astro, Card.astro, CardGrid.astro,
//                  RelatedBlock.astro, ExampleBanner.astro
//
// The site's texts, closed lists and editable lists come from
// /admin/preview-data.js (window.ADOPTICUM_PREVIEW), built from the same
// sources as the site. Linked content (project, contact person, sub-pages) is
// shown as far as the CMS provides it (fieldsMetaData); nothing is fetched.
// npm run test:cms checks that every content type has a preview, and
// npm run test:cms-preview renders every preview with the example content.

/** Content types with their own preview. Every collection in the CMS must be here. */
export const previewCollections = ['sidor', 'tjanster', 'nyheter', 'case', 'projekt', 'sensorer', 'personer', 'publikationer'];

/** Texts that belong to the preview itself, not to the site. Editors read them, so they are in Swedish. */
const chrome = {
  cards: 'Så här ser kortet ut i listor och på startsidan',
  list: 'Så här ser posten ut i listan',
  noTitle: 'Rubrik saknas',
  form: (name) => `Här visas formuläret ${name} på webbplatsen.`,
  forms: { foretag: 'Företag', student: 'Studenter och jobb' },
  people: 'Här visas personalen från samlingen Personer på webbplatsen.',
  missing: (id) => `${id} (visas med uppgifterna från den posten på webbplatsen)`,
};

/**
 * The preview components, one per content type.
 * @param {Function} h React's createElement (or a stand-in in the tests).
 * @param {object} site window.ADOPTICUM_PREVIEW: { ui, taxonomy, lists }.
 */
export function createPreviews(h, site) {
  // ---- Reading the entry --------------------------------------------------

  const toJS = (value) => (value && typeof value.toJS === 'function' ? value.toJS() : value);
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  const idLabel = (id) => String(id ?? '').replace(/^(sv|en)\//, '');

  /** Everything a preview needs from the CMS props, as plain values. */
  function read(props) {
    const d = toJS(props.entry.getIn(['data'])) ?? {};
    const i18n = toJS(props.entry.getIn(['i18n'])) ?? {};
    // The hidden lang field says which language is shown; i18n holds the other languages.
    const lang = d.lang === 'sv' || d.lang === 'en' ? d.lang : 'sv' in i18n ? 'en' : 'sv';
    const t = (key) => site.ui[lang]?.[key] ?? site.ui.sv[key] ?? key;
    const label = (labels, key) => labels?.[key]?.[lang] ?? key ?? '';
    const listLabel = (list, key) => site.lists[list]?.find((item) => item.key === key)?.[lang] ?? key ?? '';
    /** The URL the CMS shows an image with, also for images not saved yet. */
    const asset = (path) => {
      if (!text(path)) return undefined;
      const found = props.getAsset?.(path);
      return found ? String(found) : path;
    };
    /** A linked entry's fields (flattened, e.g. "photo.src"), or undefined if the CMS doesn't have them. */
    const linked = (field, collection, id) => {
      if (!id) return undefined;
      const data = toJS(props.fieldsMetaData?.getIn?.([field, collection, id]));
      return data && typeof data === 'object' ? data : undefined;
    };
    const body = () => props.widgetFor?.('body') ?? null;
    return { d, i18n, lang, t, label, listLabel, asset, linked, body };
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

  // ---- Shared parts (PageHeader, Card, PersonCard, RelatedBlock ...) --------

  function Root(collection, lang, ...children) {
    return h('div', { className: `cms-preview cms-preview--${collection}`, lang }, ...children);
  }

  function ExampleBanner(r) {
    return h('p', { className: 'example-banner', role: 'note' }, r.t('example.banner'));
  }

  function PageHeader(r, { title, eyebrow, summary }, ...children) {
    return h(
      'div',
      { className: 'page-header' },
      h(
        'div',
        { className: 'container' },
        r.d.example ? ExampleBanner(r) : null,
        text(eyebrow) ? h('p', { className: 'eyebrow' }, eyebrow) : null,
        h('h1', null, text(title) || h('span', { className: 'cms-preview-missing' }, chrome.noTitle)),
        text(summary) ? h('p', { className: 'lead' }, summary) : null,
        ...children,
      ),
    );
  }

  /** A card in a list. Links lead nowhere in the preview. */
  function Card({ title, image, meta, body, tags = [], headingLevel = 3, key }) {
    return h(
      'article',
      { className: 'card', key },
      image ? h('img', { className: 'card-image', src: image, alt: '' }) : null,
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
        text(person.role) || text(person.organisation)
          ? h('p', { className: 'role' }, [text(person.role), text(person.organisation)].filter(Boolean).join(', '))
          : null,
        text(person.specialty) ? h('p', { className: 'specialty' }, person.specialty) : null,
        text(person.email)
          ? h(
              'p',
              { className: 'email' },
              h('span', { className: 'visually-hidden' }, `${r.t('person.email')}: `),
              h('a', null, person.email),
            )
          : null,
      ),
    );
  }

  /** A linked person, or a placeholder with the id when the CMS has no details. */
  function LinkedPerson(r, field, id) {
    if (!id) return null;
    const person = r.linked(field, 'personer', id);
    return person ? PersonCard(r, person) : h('p', { className: 'cms-preview-missing' }, chrome.missing(idLabel(id)));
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
  const PageImage = (r, className, image) => {
    const src = r.asset(image?.src);
    return src ? h('img', { className, src, alt: image?.alt ?? '' }) : null;
  };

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
        PageImage(r, 'hero-image', d.image),
        Prose(r),
        subpages.length > 0
          ? h(
              'section',
              { className: 'subpages' },
              h('h2', null, r.t('subpages.heading')),
              CardGrid(
                undefined,
                ...subpages.map((page, i) =>
                  Card({ key: i, title: page.title, body: page.summary, image: r.asset(page['image.src'] ?? page.image?.src) }),
                ),
              ),
            )
          : null,
        d.form ? h('p', { className: 'cms-preview-note' }, chrome.form(chrome.forms[d.form] ?? d.form)) : null,
        d.layout === 'kontakt'
          ? h('section', { className: 'people' }, h('h2', null, r.t('contact.people')), h('p', { className: 'cms-preview-note' }, chrome.people))
          : null,
      ),
      CardSection(Card({ title: d.title, body: d.summary, image: r.asset(d.image?.src) })),
    );
  }

  /** Service: ServicePage.astro, card from ServiceList.astro. */
  function tjanster(props) {
    const r = read(props);
    const { d } = r;
    const audience = d.audience ? `${r.t('service.audience')}: ${r.label(site.taxonomy.audiences, d.audience).toLowerCase()}` : '';
    const cases = list(d.relatedCases).map((id) => r.linked('relatedCases', 'case', id) ?? { title: idLabel(id) });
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
        PageImage(r, 'news-image', d.image),
        Prose(
          r,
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
    return Root(
      'case',
      r.lang,
      PageHeader(
        r,
        { title: d.title, summary: d.summary, eyebrow: company || r.t('section.case') },
        tags.filter(Boolean).length > 0
          ? h('ul', { className: 'tags' }, ...tags.filter(Boolean).map((tag, i) => h('li', { className: 'tag', key: i }, tag)))
          : null,
      ),
      h(
        'div',
        { className: 'container body' },
        PageImage(r, 'case-image', d.image),
        h('div', { className: 'steps' }, step('case.problem', d.problem), step('case.solution', d.solution), step('case.result', d.result)),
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
      CardSection(Card({ title: d.title, body: d.summary, tags, headingLevel: 2 })),
    );
  }

  /** Project: ProjectPage.astro, card from ProjectList.astro. */
  function projekt(props) {
    const r = read(props);
    const { d } = r;
    const funders = list(d.funders).filter((f) => text(f));
    const period = [formatDate(d.start, r.lang), formatDate(d.end, r.lang)].filter(Boolean).join(' – ');
    const links = list(d.links).filter((l) => text(l?.label));
    const publications = list(d.publications).map((id) => r.linked('publications', 'publikationer', id) ?? { title: idLabel(id) });
    const logos = list(d.logos).map((logo) => ({ src: r.asset(logo?.src), alt: logo?.alt ?? '' })).filter((logo) => logo.src);
    return Root(
      'projekt',
      r.lang,
      PageHeader(r, { title: d.name, summary: d.summary, eyebrow: r.t('section.projekt') }),
      h(
        'div',
        { className: 'container layout' },
        Prose(
          r,
          links.length > 0
            ? h(
                'section',
                null,
                h('h2', null, r.t('project.links')),
                h('ul', null, ...links.map((l, i) => h('li', { key: i }, h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.label)))),
              )
            : null,
          publications.length > 0
            ? h(
                'section',
                null,
                h('h2', null, r.t('project.publications')),
                h(
                  'ul',
                  null,
                  ...publications.map((p, i) =>
                    h(
                      'li',
                      { key: i },
                      h('a', p.url ? { href: p.url, target: '_blank', rel: 'noopener' } : null, p.title),
                      p.year ? ` (${p.year}, ${r.label(site.taxonomy.publicationTypes, p.type).toLowerCase()})` : '',
                    ),
                  ),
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
            period ? h('dt', null, r.t('project.period')) : null,
            period ? h('dd', null, period) : null,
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
    return Root(
      'sensorer',
      r.lang,
      PageHeader(r, { title: d.name, summary: d.summary, eyebrow: r.t('section.sensorer') }),
      h(
        'div',
        { className: 'container layout' },
        h('div', { className: 'prose' }, PageImage(r, 'sensor-image', d.image), r.body()),
        h(
          'aside',
          { className: 'facts' },
          h('h2', null, r.t('sensor.facts')),
          h(
            'dl',
            null,
            h('dt', null, r.t('sensor.type')),
            h('dd', null, d.type ?? ''),
            ...facts.flatMap((f, i) => [h('dt', { key: `t${i}` }, f.label), h('dd', { key: `d${i}` }, f.value ?? '')]),
          ),
          text(d.evaluation?.label)
            ? h('p', null, h('a', { href: d.evaluation.url, target: '_blank', rel: 'noopener' }, d.evaluation.label))
            : null,
          d.lendable ? h('div', { className: 'lend' }, h('p', null, r.t('sensor.lendable')), ContactButton(r)) : null,
        ),
      ),
      CardSection(
        Card({ title: d.name, meta: d.type, body: d.summary, tags: d.lendable ? [r.t('sensor.lendable')] : [], headingLevel: 2 }),
      ),
    );
  }

  /** Person: PersonCard.astro under its group, as in PeopleList.astro. */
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
        d.group ? h('h2', null, r.label(site.taxonomy.personGroups, d.group)) : null,
        CardGrid('20rem', PersonCard(r, d)),
      ),
    );
  }

  /** Publication: one item in PublicationList.astro. Publications have no language; shown in Swedish. */
  function publikationer(props) {
    const r = read(props);
    const { d } = r;
    const authors = list(d.authors).filter((a) => text(a));
    return Root(
      'publikationer',
      r.lang,
      h(
        'div',
        { className: 'container body' },
        r.d.example ? ExampleBanner(r) : null,
        h('p', { className: 'cms-preview-label' }, chrome.list),
        h(
          'ul',
          { className: 'list' },
          h(
            'li',
            null,
            h('p', { className: 'meta' }, [d.year, d.type ? r.label(site.taxonomy.publicationTypes, d.type) : ''].filter(Boolean).join(' · ')),
            h('p', { className: 'title' }, h('a', d.url ? { href: d.url, target: '_blank', rel: 'noopener' } : null, text(d.title) || chrome.noTitle)),
            authors.length > 0 ? h('p', { className: 'authors' }, authors.join(', ')) : null,
            text(d.summary) ? h('p', null, d.summary) : null,
          ),
        ),
      ),
    );
  }

  return { sidor, tjanster, nyheter, case: caseEntry, projekt, sensorer, personer, publikationer };
}

// ---- Registration in the CMS ---------------------------------------------------

if (typeof window !== 'undefined' && window.CMS && window.ADOPTICUM_PREVIEW) {
  const CMS = window.CMS;
  const h = CMS.React?.createElement ?? window.h;
  const previews = createPreviews(h, window.ADOPTICUM_PREVIEW);
  // The site's fonts and colours in every preview, settings included.
  CMS.registerPreviewStyle('/admin/preview.css');
  for (const name of previewCollections) CMS.registerPreviewTemplate(name, previews[name]);
}
