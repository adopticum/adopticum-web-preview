// Documents (A18): the document library and the document block in body text.
// One place for the Markdown format of the block and for how a document is
// described ("PDF, 1,2 MB"), read by the CMS (src/cms/preview.js registers the
// block as an editor component), the build (src/lib/documents.ts,
// src/components/Body.astro, src/lib/content.ts) and the checks (scripts/).
//
// The library is one folder, public/dokument/. The site serves the files as
// they are, at /dokument/<file>. Content stores that address.
//
// The block is saved as one line of HTML:
//
//   <p class="dokument"><a href="/dokument/utvardering.pdf">Utvärdering av sensorn</a></p>
//
// The build adds the file type and size inside the link (Body.astro). Styles:
// .prose .dokument in src/styles/global.css.
//
// Plain JavaScript with no imports: the CMS loads it as is from /admin/dokument.js.

/** Where documents are kept in the repository, for the CMS (a path from the project root). */
export const documentMediaFolder = '/public/dokument';
/** The address the site serves them at, and what content stores. */
export const documentPublicFolder = '/dokument/';

/** File types with a name visitors know. Others are shown as their extension in capitals. */
const typeNames = {
  pdf: 'PDF',
  doc: 'Word',
  docx: 'Word',
  xls: 'Excel',
  xlsx: 'Excel',
  ppt: 'PowerPoint',
  pptx: 'PowerPoint',
  odt: 'ODT',
  zip: 'ZIP',
  csv: 'CSV',
  txt: 'Text',
};

/** The file type of a document, e.g. "PDF". */
export function documentType(path) {
  const ext = String(path ?? '').split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  return typeNames[ext] ?? (ext ? ext.toUpperCase() : '');
}

/** A file size in the page's language: "850 kB", "1,2 MB" (sv) or "1.2 MB" (en). */
export function formatFileSize(bytes, lang) {
  const number = (value, digits) =>
    value.toLocaleString(lang === 'en' ? 'en-GB' : 'sv-SE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  if (bytes < 1000 * 1000) return `${number(Math.max(1, Math.round(bytes / 1000)), 0)} kB`;
  return `${number(bytes / (1000 * 1000), 1)} MB`;
}

/** What a link to a document says about it: "PDF, 1,2 MB", or only the type when the size is unknown. */
export function documentNote(path, bytes, lang) {
  return [documentType(path), typeof bytes === 'number' ? formatFileSize(bytes, lang) : ''].filter(Boolean).join(', ');
}

/** Whether a value is a document from the library: /dokument/<file>. */
export function isDocumentPath(value) {
  return typeof value === 'string' && value.startsWith(documentPublicFolder) && value.length > documentPublicFolder.length && !value.slice(documentPublicFolder.length).includes('/');
}

const htmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const htmlUnescape = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const oneLine = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
/** A file address in an href, and back. Spaces and other characters are encoded. */
const toHref = (path) => htmlEscape(encodeURI(String(path ?? '')));
const fromHref = (href) => {
  const value = htmlUnescape(href);
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
};

const block = String.raw`<p class="dokument"><a href="([^"\n]*)">([^\n]*?)</a></p>`;
/** One block, for the CMS (the m flag makes it a block component there). */
export const bodyDocumentPattern = new RegExp(`^${block}$`, 'm');
const allBlocks = () => new RegExp(`^${block}$`, 'gm');

/** Field values from a match of bodyDocumentPattern. */
export function bodyDocumentFromBlock(match) {
  return { file: fromHref(match[1]), text: htmlUnescape(match[2]) };
}

/** Markdown for field values. Also called with {} when the editor starts. */
export function bodyDocumentToBlock({ file = '', text = '' } = {}) {
  return `<p class="dokument"><a href="${toHref(file)}">${htmlEscape(oneLine(text))}</a></p>`;
}

/** The block's id in the CMS, as listed in the body field's editor_components. */
export const bodyDocumentComponentId = 'dokument';

/** The file field for a document, in the block and in the documents fields (src/lib/cms-config.ts). */
export const documentFileField = {
  widget: 'file',
  media_folder: documentMediaFolder,
  public_folder: documentPublicFolder.replace(/\/$/, ''),
  choose_url: false,
};

/** The editor component for CMS.registerEditorComponent(). */
export function bodyDocumentComponent(doc = globalThis.document) {
  return {
    id: bodyDocumentComponentId,
    label: 'Dokument',
    icon: 'description',
    trigger: 'button',
    mode: 'dialog',
    summary: '{{text}}',
    fields: [
      { name: 'file', label: 'Fil', ...documentFileField, hint: 'Välj en fil i dokumentbiblioteket eller ladda upp en ny. Samma fil kan användas på flera sidor.' },
      {
        name: 'text',
        label: 'Länktext',
        widget: 'string',
        hint: 'Vad dokumentet är, till exempel ”Utvärdering av Gocator 2340”. Filtyp och storlek läggs till på sidan.',
      },
    ],
    pattern: bodyDocumentPattern,
    fromBlock: bodyDocumentFromBlock,
    toBlock: bodyDocumentToBlock,
    toPreview(props) {
      // As on the site, without the size: the build reads it from the file.
      const p = doc.createElement('p');
      p.className = 'dokument';
      const a = doc.createElement('a');
      a.textContent = oneLine(props.text) || 'Länktext saknas';
      const type = documentType(props.file);
      if (type) {
        const info = doc.createElement('span');
        info.className = 'dokument-info';
        info.textContent = ` (${type})`;
        a.append(info);
      }
      p.append(a);
      return p;
    },
  };
}

/** Every document a body refers to, in a block or in a link of its own: /dokument/<file>. */
export function bodyDocuments(body) {
  const text = String(body ?? '');
  const found = new Set();
  for (const match of text.matchAll(allBlocks())) found.add(bodyDocumentFromBlock(match).file);
  // A link of its own: an address on this site, not /dokument/ on another site.
  for (const match of text.matchAll(/(?<=[("<\s])\/dokument\/[^\s)"'<>]+/g)) found.add(fromHref(match[0]));
  return [...found];
}

/**
 * What is wrong with the document blocks in a body, in Swedish for editors.
 * Whether the files exist is checked by the build (src/lib/content.ts).
 */
export function bodyDocumentProblems(body) {
  const problems = [];
  const text = String(body ?? '').replace(/\r\n?/g, '\n');
  for (const match of text.matchAll(allBlocks())) {
    const { file, text: linkText } = bodyDocumentFromBlock(match);
    const name = file.split('/').pop() || '(ingen fil)';
    if (!isDocumentPath(file)) problems.push(`dokumentet ${name} ligger inte i dokumentbiblioteket. Välj filen på nytt i blocket Dokument.`);
    if (!linkText.trim()) problems.push(`dokumentet ${name} saknar länktext. Skriv en i blocket Dokument.`);
  }
  if (/<p class="dokument"/.test(text.replace(allBlocks(), ''))) {
    problems.push('har ett Dokument-block som har ändrats för hand och inte går att läsa. Ta bort det och lägg in dokumentet på nytt med blocket Dokument.');
  }
  return problems;
}
