// Runs Python (Pyodide) in a Web Worker so an endless loop can be stopped without freezing the page.
const SRC = `importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
const ready = loadPyodide();
onmessage = async e => {
  let out = '';
  try {
    const py = await ready;
    py.setStdout({ batched: s => { out += s + '\\n'; } });
    py.setStderr({ batched: s => { out += s + '\\n'; } });
    await py.runPythonAsync(e.data);
    postMessage({ ok: true, out });
  } catch (err) { postMessage({ ok: false, out: out + String(err.message || err) }); }
};`;
let worker = null, pending = null;
export function run(code) {
  return new Promise(resolve => {
    pending = resolve;
    if (!worker) {
      worker = new Worker(URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' })));
      worker.onmessage = e => { const r = pending; pending = null; r && r(e.data); };
      worker.onerror = () => { const r = pending; pending = null; stop(); r && r({ ok: false, out: 'NETWORK' }); };
    }
    worker.postMessage(code);
  });
}
export function stop() {
  if (worker) { worker.terminate(); worker = null; }
  if (pending) { const r = pending; pending = null; r({ ok: false, out: 'STOPPED' }); }
}
