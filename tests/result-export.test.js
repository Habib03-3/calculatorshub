import test from 'node:test';
import assert from 'node:assert/strict';
import { buildResultPdf, buildShareText, toPdfText, wrapText } from '../src/lib/result-export.js';

const sample = {
  name: 'Asphalt Calculator',
  inputs: [['Paved length (ft)', '20'], ['Asphalt density (lb/ft³)', '145']],
  primary: '4.5675 short tons of asphalt',
  details: [['Paved area', '240 sq ft']],
  formula: 'Volume = length × width × thickness.',
  url: 'https://calcucalculatorshubs.online/calculators/asphalt-calculator/',
  date: 'December 4, 2026'
};
const asText = bytes => Buffer.from(bytes).toString('latin1');

test('PDF is well formed and contains the real result', () => {
  const pdf = asText(buildResultPdf(sample));
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.ok(pdf.trimEnd().endsWith('%%EOF'));
  assert.match(pdf, /\(4\.5675 short tons of asphalt\)/);
  assert.match(pdf, /\(Asphalt Calculator\)/);
  const xref = Number(/startxref\n(\d+)/.exec(pdf)[1]);
  assert.equal(pdf.slice(xref, xref + 4), 'xref');
});

test('PDF refuses to build without a result', () => {
  assert.throws(() => buildResultPdf({ ...sample, primary: '  ' }), /No calculated result/);
});

test('long content paginates and long unbroken values wrap', () => {
  const details = Array.from({ length: 90 }, (_, i) => [`Row ${i}`, 'x'.repeat(120)]);
  const pdf = asText(buildResultPdf({ ...sample, details }));
  assert.ok(/\/Count (\d+)/.exec(pdf)[1] > 1);
  assert.ok(wrapText('9'.repeat(200), 10, 100).every(line => line.length < 200));
});

test('unsupported characters degrade safely and parentheses are escaped', () => {
  assert.equal(toPdfText('√2 ≈ π'), 'sqrt2 ~ pi');
  const pdf = asText(buildResultPdf({ ...sample, primary: 'f(x) = (1)\\2' }));
  assert.match(pdf, /f\\\(x\\\) = \\\(1\\\)\\\\2/);
});

test('share text carries calculator name, inputs and result', () => {
  const text = buildShareText(sample);
  assert.match(text, /^Asphalt Calculator - CalcucalculatorsHubs/);
  assert.match(text, /Result: 4\.5675 short tons of asphalt/);
  assert.match(text, /- Paved length \(ft\): 20/);
});
