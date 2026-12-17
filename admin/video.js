// The video block in body text (A18): one place for its Markdown format, read by
// the CMS (src/cms/preview.js registers it as an editor component), the build
// (src/components/Body.astro finishes the markup, src/lib/content.ts checks
// every body) and the checks (scripts/).
//
// Nothing is fetched from YouTube until the visitor clicks: the page shows a
// preview image from the image library, a play button and a note that the video
// plays from YouTube. The click loads the player from youtube-nocookie.com
// (the script in Body.astro). Without JavaScript the button is a link to the
// video on YouTube. Videos on other services go in as an ordinary link.
//
// Saved as an HTML <figure> around an ordinary Markdown image, as the image
// block (src/cms/bild.js), so that Astro optimises the preview image:
//
//   <figure class="video">
//
//   ![](<../../../assets/bilder/forhandsbild.jpg>)
//
//   <figcaption><a href="https://www.youtube.com/watch?v=abc123">Title</a></figcaption>
//   </figure>
//
// The image has no alt text: the play button and the caption name the video.
// Styles: .prose .video in src/styles/global.css.
//
// Plain JavaScript; it imports only the image block, which the CMS loads from /admin/bild.js.

import { bodyImageMediaFolder, toMediaFolder, toRelative } from './bild.js';

/** The video's id from a YouTube address (watch, youtu.be, embed, shorts), or undefined. */
export function youtubeId(url) {
  let parsed;
  try {
    parsed = new URL(String(url ?? '').trim());
  } catch {
    return undefined;
  }
  const host = parsed.hostname.replace(/^(www|m)\./, '');
  const id = /^[A-Za-z0-9_-]{6,20}$/;
  let candidate;
  if (host === 'youtu.be') candidate = parsed.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    candidate = parsed.pathname === '/watch' ? parsed.searchParams.get('v') : parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
  }
  return candidate && id.test(candidate) ? candidate : undefined;
}

/** The address of the video on YouTube: the link without JavaScript. */
export const youtubeWatchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
/** The player, loaded on click. No cookies until the visitor plays the video. */
export const youtubeEmbedUrl = (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;

const htmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const htmlUnescape = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const oneLine = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

const block = String.raw`<figure class="video">\n\n!\[\]\(<([^>\n]*)>\)\n\n<figcaption><a href="([^"\n]*)">([^\n]*?)</a></figcaption>\n</figure>`;
/** One block, for the CMS (the m flag makes it a block component there). */
export const bodyVideoPattern = new RegExp(`^${block}$`, 'm');
const allBlocks = () => new RegExp(`^${block}$`, 'gm');

/** Field values from a match of bodyVideoPattern. */
export function bodyVideoFromBlock(match) {
  return { image: toMediaFolder(match[1]), url: htmlUnescape(match[2]), title: htmlUnescape(match[3]) };
}

/** Markdown for field values. Also called with {} when the editor starts. */
export function bodyVideoToBlock({ url = '', title = '', image = '' } = {}) {
  // A YouTube address is saved in one form; anything else as written, for the build to report.
  const id = youtubeId(url);
  const href = id ? youtubeWatchUrl(id) : oneLine(url);
  return [
    '<figure class="video">',
    '',
    `![](<${toRelative(String(image ?? '')).replace(/[<>\n]/g, '')}>)`,
    '',
    `<figcaption><a href="${htmlEscape(href)}">${htmlEscape(oneLine(title))}</a></figcaption>`,
    '</figure>',
  ].join('\n');
}

/** The block's id in the CMS, as listed in the body field's editor_components. */
export const bodyVideoComponentId = 'video';

/** Texts on the page, as in src/i18n/ui.ts (the CMS shows the Swedish ones). */
const previewTexts = { play: 'Spela videon', note: 'Videon spelas från YouTube.' };

/** The editor component for CMS.registerEditorComponent(). */
export function bodyVideoComponent(doc = globalThis.document) {
  return {
    id: bodyVideoComponentId,
    label: 'Video',
    icon: 'smart_display',
    trigger: 'button',
    mode: 'dialog',
    summary: '{{title}}',
    fields: [
      {
        name: 'url',
        label: 'Adress på YouTube',
        widget: 'string',
        pattern: [String.raw`^https://(www\.|m\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)/`, 'Klistra in adressen till videon på YouTube'],
        hint: 'Till exempel https://www.youtube.com/watch?v=… Videor från andra tjänster, som Facebook, läggs in som en vanlig länk.',
      },
      { name: 'title', label: 'Titel', widget: 'string', hint: 'Vad videon visar. Står under bilden och på spelknappen.' },
      {
        name: 'image',
        label: 'Förhandsbild',
        widget: 'image',
        choose_url: false,
        hint: 'Visas tills besökaren klickar, så att inget hämtas från YouTube innan dess. Ta en skärmbild ur videon, helst 16:9.',
      },
    ],
    pattern: bodyVideoPattern,
    fromBlock: bodyVideoFromBlock,
    toBlock: bodyVideoToBlock,
    toPreview(props, getAsset) {
      // The markup Body.astro gives the block on the site.
      const figure = doc.createElement('figure');
      figure.className = 'video';
      const frame = doc.createElement('div');
      frame.className = 'video-frame';
      if (props.image) {
        const p = doc.createElement('p');
        const img = doc.createElement('img');
        img.setAttribute('src', getAsset?.(props.image)?.url ?? props.image);
        img.setAttribute('alt', '');
        p.append(img);
        frame.append(p);
      }
      const play = doc.createElement('span');
      play.className = 'video-play';
      play.setAttribute('title', `${previewTexts.play}: ${oneLine(props.title)}`);
      frame.append(play);
      figure.append(frame);
      const caption = doc.createElement('figcaption');
      caption.textContent = `${oneLine(props.title)} `;
      const note = doc.createElement('span');
      note.className = 'video-note';
      note.textContent = previewTexts.note;
      caption.append(note);
      figure.append(caption);
      return figure;
    },
  };
}

/** The body without its video blocks, for the image check (their image is checked here). */
export function withoutVideoBlocks(body) {
  return String(body ?? '').replace(/\r\n?/g, '\n').replace(allBlocks(), '');
}

/** What is wrong with the videos in a body, in Swedish for editors. */
export function bodyVideoProblems(body) {
  const problems = [];
  const text = String(body ?? '').replace(/\r\n?/g, '\n');
  for (const match of text.matchAll(allBlocks())) {
    const { image, url, title } = bodyVideoFromBlock(match);
    const name = oneLine(title) || url || '(utan titel)';
    if (!youtubeId(url)) problems.push(`videon ${name} har ingen adress på YouTube. Klistra in adressen i blocket Video, eller lägg in videon som en vanlig länk.`);
    if (!oneLine(title)) problems.push(`en video (${url || 'utan adress'}) saknar titel. Skriv en i blocket Video.`);
    if (!image.startsWith(bodyImageMediaFolder) || image.length === bodyImageMediaFolder.length) {
      problems.push(`videon ${name} saknar förhandsbild ur bildbiblioteket. Välj en i blocket Video.`);
    }
  }
  const rest = text.replace(allBlocks(), '');
  if (/<figure class="video"/.test(rest)) {
    problems.push('har ett Video-block som har ändrats för hand och inte går att läsa. Ta bort det och lägg in videon på nytt med blocket Video.');
  }
  // An embedded player would load from the other service when the page opens.
  if (/<iframe\b/i.test(rest)) problems.push('har en inbäddad spelare (iframe). Lägg in videor med blocket Video, eller som en vanlig länk.');
  return problems;
}
