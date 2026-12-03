/** Return input keys that do not apply to the selected calculator mode. */
export function getHiddenFieldKeys(profile, values = {}) {
  const hidden = new Set();
  if ((profile === 'pool' || profile === 'pond') && values.shape === 'circle') {
    hidden.add('length');
    hidden.add('width');
  }
  if (profile === 'pool' && values.shape !== 'circle') hidden.add('diameter');
  if (profile === 'pond' && values.shape !== 'circle') hidden.add('diameter');
  if (profile === 'tank' && values.shape === 'cylinder') {
    hidden.add('length');
    hidden.add('width');
  }
  if (profile === 'tank' && values.shape !== 'cylinder') hidden.add('diameter');
  if (profile === 'bodyfat' && values.equation === 'men') hidden.add('hip');
  return hidden;
}
