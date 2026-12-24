import http from 'node:http';
import type {AddressInfo} from 'node:net';

/**
 * Relays Esri tiles to the render tabs for the length of one render: shared between tabs, retried on network
 * hiccups, honours HTTPS_PROXY settings of Node. Memory only, because Esri does not allow storing tiles.
 */
export const startEsriRelay = async () => {
  const memory = new Map<string, Promise<Buffer>>();
  const get = async (key: string) => {
    let last: unknown;
    for (let i = 0; i < 9; i++) {
      try {
        const res = await fetch(`https://services.arcgisonline.com/ArcGIS/rest/services/${key.startsWith('polar/') ? 'Polar/Antarctic_Imagery' : 'World_Imagery'}/MapServer/tile/${key.replace('polar/', '')}`, {signal: AbortSignal.timeout(6000 + 2000 * i)});
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return Buffer.from(await res.arrayBuffer());
      } catch (e) {
        last = e;
        await new Promise((r) => setTimeout(r, Math.min(4000, 400 * 2 ** i)));
      }
    }
    throw last;
  };
  const server = http.createServer(async (req, res) => {
    const key = req.url!.slice(1);
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (!/^(polar\/)?\d+\/\d+\/\d+$/.test(key)) return void res.writeHead(404).end();
    if (!memory.has(key)) memory.set(key, get(key));
    try {
      const tile = await memory.get(key);
      res.writeHead(200, {'Content-Type': 'image/jpeg'}).end(tile);
    } catch (e) {
      memory.delete(key);
      console.error(`Esri tile ${key} failed: ${e}`);
      res.writeHead(502).end();
    }
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  return {url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/{z}/{y}/{x}`, close: () => { server.closeAllConnections(); server.close(); }};
};
