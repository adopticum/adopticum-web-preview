// The image block in body text (A17): one place for its Markdown format, read by
// the CMS (src/cms/preview.js registers it as an editor component), the build
// (src/lib/content.ts checks every body) and the checks (scripts/).
//
// Saved as an HTML <figure> with a class for the placement, around an ordinary
// Markdown image, so that Astro optimises the image like any other:
//
//   <figure class="bild bild--hoger">
//
//   ![Alt text](<../../../assets/bilder/foto.jpg>)
//
//   <figcaption>Caption</figcaption>
//   </figure>
//
// The blank lines matter: they end the HTML so the image line is read as
// Markdown. The path is relative to the content file (src/content/<collection>/
// <lang>/<file>.md), as Astro only optimises relative paths; the CMS works with
// the media folder path (/src/assets/bilder/foto.jpg) and the block converts.
// Styles: .prose .bild in src/styles/global.css, copied in src/cms/preview.css.
//
// Plain JavaScript with no imports: the CMS loads it as is from /admin/bild.js.

/** Placements, with the names editors see. The first is the default. */
export const bodyImagePositions = {
  bred: 'Bred, i textflödet',
  hoger: 'Till höger, texten flyter runt',
  vanster: 'Till vänster, texten flyter runt',
  smal: 'Smal, centrerad',
};

/** The CMS media folder (media_folder and public_folder in src/lib/cms-config.ts). */
export const bodyImageMediaFolder = '/src/assets/bilder/';
/** The same folder, relative to a content file. */
const relativeFolder = '../../../assets/bilder/';

const block = String.raw`<figure class="bild bild--([a-z]+)">\n\n!\[((?:\\.|[^\\\]\n])*)\]\(<([^>\n]*)>\)\n\n(?:<figcaption>([^\n]*)</figcaption>\n)?</figure>`;
/** One block, for the CMS (the m flag makes it a block component there). */
export const bodyImagePattern = new RegExp(`^${block}$`, 'm');
const allBlocks = () => new RegExp(`^${block}$`, 'gm');

const markdownEscape = (s) => s.replace(/[\\`*_[\]<>&!]/g, '\\$&');
const markdownUnescape = (s) => s.replace(/\\([!-/:-@[-`{-~])/g, '$1');
const htmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const htmlUnescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const oneLine = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

/** The CMS path of an image as written in the block, and back. Also used by the video block (src/cms/video.js). */
export const toRelative = (src) => (src.startsWith(bodyImageMediaFolder) ? relativeFolder + src.slice(bodyImageMediaFolder.length) : src);
export const toMediaFolder = (src) => (src.startsWith(relativeFolder) ? bodyImageMediaFolder + src.slice(relativeFolder.length) : src);

/** Field values from a match of bodyImagePattern. */
export function bodyImageFromBlock(match) {
  return {
    position: match[1],
    alt: markdownUnescape(match[2]),
    image: toMediaFolder(match[3]),
    caption: match[4] === undefined ? '' : htmlUnescape(match[4]),
  };
}

/** Markdown for field values. Also called with {} when the editor starts. */
export function bodyImageToBlock({ image = '', alt = '', caption = '', position = 'bred' } = {}) {
  const text = oneLine(caption);
  return [
    `<figure class="bild bild--${position in bodyImagePositions ? position : 'bred'}">`,
    '',
    `![${markdownEscape(oneLine(alt))}](<${toRelative(String(image ?? '')).replace(/[<>\n]/g, '')}>)`,
    '',
    ...(text ? [`<figcaption>${htmlEscape(text)}</figcaption>`] : []),
    '</figure>',
  ].join('\n');
}

/** The block's id in the CMS, as listed in the body field's editor_components. */
export const bodyImageComponentId = 'bild';

/**
 * The editor component for CMS.registerEditorComponent(). It replaces the
 * built-in image button (src/lib/cms-config.ts leaves that out). The preview is
 * built as elements, not an HTML string, so the values need no escaping and an
 * image that has not been saved yet shows from its blob URL.
 */
export function bodyImageComponent(doc = globalThis.document) {
  return {
    id: bodyImageComponentId,
    label: 'Bild',
    icon: 'image',
    trigger: 'button',
    mode: 'dialog',
    summary: '{{alt}}',
    thumbnail: 'image',
    fields: [
      { name: 'image', label: 'Bild', widget: 'image', choose_url: false },
      {
        name: 'alt',
        label: 'Alt-text',
        widget: 'string',
        hint: 'Beskriv vad bilden visar för den som inte ser den.',
      },
      { name: 'caption', label: 'Bildtext', widget: 'string', required: false, hint: 'Visas under bilden. Valfri.' },
      {
        name: 'position',
        label: 'Placering',
        widget: 'select',
        default: Object.keys(bodyImagePositions)[0],
        options: Object.entries(bodyImagePositions).map(([value, label]) => ({ value, label })),
        hint: 'På smala skärmar visas alla bilder i spaltens bredd.',
      },
    ],
    pattern: bodyImagePattern,
    fromBlock: bodyImageFromBlock,
    toBlock: bodyImageToBlock,
    toPreview(props, getAsset) {
      const position = props.position in bodyImagePositions ? props.position : 'bred';
      const figure = doc.createElement('figure');
      figure.className = `bild bild--${position}`;
      if (props.image) {
        const img = doc.createElement('img');
        img.setAttribute('src', getAsset?.(props.image)?.url ?? props.image);
        img.setAttribute('alt', props.alt ?? '');
        figure.append(img);
      }
      if (oneLine(props.caption)) {
        const caption = doc.createElement('figcaption');
        caption.textContent = oneLine(props.caption);
        figure.append(caption);
      }
      return figure;
    },
  };
}

/**
 * What is wrong with the images in a body, in Swedish for editors. Every image
 * must be a block with a known placement, alt text and a file in the media folder.
 */
export function bodyImageProblems(body) {
  const problems = [];
  const text = String(body ?? '').replace(/\r\n?/g, '\n');
  for (const match of text.matchAll(allBlocks())) {
    const { position, alt, image } = bodyImageFromBlock(match);
    const name = image.split('/').pop() || '(ingen fil)';
    if (!(position in bodyImagePositions)) {
      problems.push(`bilden ${name} har placeringen "${position}", som inte finns. Välj en placering i blocket Bild.`);
    }
    if (!alt.trim()) problems.push(`bilden ${name} saknar alt-text. Skriv en i blocket Bild.`);
    if (!image.startsWith(bodyImageMediaFolder) || image.length === bodyImageMediaFolder.length) {
      problems.push(`bilden ${name} ligger inte i mediemappen. Välj bilden på nytt i blocket Bild.`);
    }
  }
  // Whatever is left must not contain an image of another kind.
  const rest = text.replace(allBlocks(), '');
  if (/!\[[^\]\n]*\]\(/.test(rest) || /<img\b/i.test(rest)) {
    problems.push('har en bild som inte ligger i ett block Bild. Lägg in bilden med blocket Bild i stället.');
  }
  if (/<\/?figure\b/i.test(rest)) {
    problems.push('har ett Bild-block som har ändrats för hand och inte går att läsa. Ta bort det och lägg in bilden på nytt med blocket Bild.');
  }
  return problems;
}
