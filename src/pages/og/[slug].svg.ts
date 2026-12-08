import calculators from '../../data/calculators.json';

export function getStaticPaths() {
  return calculators.map((calculator) => ({
    params: { slug: calculator.slug },
    props: { calculator },
  }));
}

export function GET({ props }) {
  const name = props.calculator.name;
  const escaped = name
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title description">
  <title id="title">${escaped}</title>
  <desc id="description">Free online ${escaped} from CalcucalculatorsHubs.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#102a43"/>
      <stop offset="1" stop-color="#176b87"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5eead4"/>
      <stop offset="1" stop-color="#60a5fa"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1050" cy="110" r="210" fill="#ffffff" opacity=".055"/>
  <circle cx="1100" cy="600" r="300" fill="#ffffff" opacity=".045"/>
  <rect x="82" y="82" width="9" height="466" rx="4" fill="url(#accent)"/>
  <text x="125" y="155" fill="#a7f3d0" font-family="Arial,Helvetica,sans-serif" font-size="25" font-weight="700" letter-spacing="4">FREE ONLINE CALCULATOR</text>
  <foreignObject x="125" y="205" width="930" height="220">
    <div xmlns="http://www.w3.org/1999/xhtml" style="color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:68px;font-weight:700;line-height:1.12;overflow-wrap:anywhere;">${escaped}</div>
  </foreignObject>
  <rect x="125" y="465" width="330" height="5" rx="2" fill="url(#accent)"/>
  <text x="125" y="520" fill="#dbeafe" font-family="Arial,Helvetica,sans-serif" font-size="29" font-weight="600">CalcucalculatorsHubs</text>
  <text x="1070" y="520" text-anchor="end" fill="#bfdbfe" font-family="Arial,Helvetica,sans-serif" font-size="21">Clear calculations. Practical answers.</text>
</svg>`;
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
