// Serve native MP4 byte ranges from static, content-addressed parts.
const parts = {
  "assets/films/frequencies.mp4": {
    "url": "assets/films/frequencies-81efb7ed29",
    "size": 40988719
  }
};
const partSize = 4 * 1024 * 1024;
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.search !== '?stream=1' || req.method !== 'GET') return;
  const file = parts[url.pathname.slice(1)];
  if (file) event.respondWith(videoResponse(file, req.headers.get('Range')));
});

function videoResponse({url, size}, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  const start = match ? (match[1] ? +match[1] : Math.max(0, size - Number(match[2]))) : 0;
  const end = match?.[1] && match[2] ? Math.min(size - 1, +match[2]) : size - 1;
  if (start > end) return new Response(null, {status:416, headers:{'Content-Range':'bytes */'+size}});
  const headers = {'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1)};
  if (match) headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  let pos = start;
  const abort = new AbortController();
  const stream = new ReadableStream({
    async pull(controller) {
      const index = Math.floor(pos / partSize);
      const first = index * partSize;
      const path = '/'+url+'/'+String(index).padStart(2,'0')+'.bin';
      const res = await fetch(path, {signal:abort.signal});
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (!res.ok || bytes.length !== Math.min(partSize,size-first)) throw Error('Incomplete media part');
      const stop = Math.min(first+bytes.length,end+1);
      controller.enqueue(bytes.subarray(pos-first,stop-first));
      pos = stop;
      if (pos > end) controller.close();
    },
    cancel() { abort.abort(); }
  });
  return new Response(stream, {status: match ? 206 : 200, headers});
}
