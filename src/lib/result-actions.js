import { buildResultPdf, buildShareText } from './result-export.js';

const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();

/** Read the currently displayed calculation straight from the page (read-only). */
function readResult() {
  const result = document.querySelector('#calc-result');
  const primary = clean(document.querySelector('#result-primary')?.textContent);
  if (!result || result.hidden || !primary) return null;

  const inputs = [...document.querySelectorAll('#calc-form [data-field-key]')]
    .filter(wrapper => !wrapper.hidden)
    .map(wrapper => {
      const label = wrapper.querySelector('label');
      const control = wrapper.querySelector('input, select');
      if (!label || !control || control.disabled) return null;
      const unit = clean(label.querySelector('.unit')?.textContent);
      const text = clean([...label.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(''));
      const value = control.tagName === 'SELECT' ? control.options[control.selectedIndex]?.text : control.value;
      return [unit ? `${text} ${unit}` : text, clean(value)];
    })
    .filter(Boolean);

  const dts = [...document.querySelectorAll('#result-details dt')];
  const details = dts.map(dt => [clean(dt.textContent), clean(dt.nextElementSibling?.textContent)]);

  return {
    name: clean(document.querySelector('.calculator-page-head h1')?.textContent) || clean(document.title),
    inputs,
    primary,
    details,
    formula: clean(document.querySelector('.formula-box p')?.textContent),
    url: location.origin + location.pathname,
    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function initResultActions() {
  const pdfButton = document.querySelector('#download-pdf');
  const shareButton = document.querySelector('#share-result');
  const status = document.querySelector('#share-status');
  if (!pdfButton || !shareButton) return;

  let timer;
  const say = message => {
    if (!status) return;
    status.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 4000);
  };

  pdfButton.addEventListener('click', () => {
    const data = readResult();
    if (!data) return say('Calculate a result first.');
    try {
      const blob = new Blob([buildResultPdf(data)], { type: 'application/pdf' });
      const link = document.createElement('a');
      const slug = location.pathname.split('/').filter(Boolean).pop() || 'calculator';
      link.href = URL.createObjectURL(blob);
      link.download = `${slug}-result.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      say('PDF downloaded.');
    } catch {
      say('PDF could not be created.');
    }
  });

  shareButton.addEventListener('click', async () => {
    const data = readResult();
    if (!data) return say('Calculate a result first.');
    const text = buildShareText(data);
    const payload = { title: `${data.name} - CalcucalculatorsHubs`, text, url: data.url };
    if (typeof navigator.share === 'function' && (typeof navigator.canShare !== 'function' || navigator.canShare(payload))) {
      try {
        await navigator.share(payload);
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return; // user closed the share sheet
      }
    }
    say(await copyText(`${text}\n\n${data.url}`) ? 'Result copied to clipboard.' : 'Sharing is unavailable in this browser.');
  });
}
