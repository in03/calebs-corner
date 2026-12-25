/* Runs SlangLang off the main thread, so a runaway loop can be stopped. */
importScripts('/vendor/slang.js');
onmessage = ({ data }) => {
  const out = [];
  const print = (...a) => { if (out.length < 200) out.push(a.map((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v))).join(' ')); };
  console.warn = () => {};
  let js = '';
  try {
    js = String(Slang(data)).trim();
    new Function('console', js)({ log: print, error: print, warn: print });
    postMessage({ js, out: out.join('\n') });
  } catch (e) {
    postMessage({ js, out: out.join('\n'), error: String(e.message || e).split('Instead, I was expecting')[0].trim() });
  }
};
