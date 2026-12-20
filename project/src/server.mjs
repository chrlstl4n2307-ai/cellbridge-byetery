import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { newDemo, advanceDemo } from './escrow.mjs';
import { readQuote } from './reflector.mjs';

const files = new Map([
  ['/', ['index.html','text/html; charset=utf-8']],
  ['/app.js', ['app.js','text/javascript; charset=utf-8']],
  ['/byetery.css', ['byetery.css','text/css; charset=utf-8']],
  ['/style.css', ['style.css','text/css; charset=utf-8']],
]);
const scenarios = new Map();
const port = Number(process.env.PORT || 3100);
const JSON_HEADERS = {'content-type':'application/json; charset=utf-8','cache-control':'no-store'};
function reply(res,status,data) { res.writeHead(status, JSON_HEADERS); res.end(JSON.stringify(data)); }
async function body(req) {
  let n=0, chunks=[];
  for await (const c of req) {
    n+=c.length;
    if(n>8192) throw new Error('Request too large');
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
const server = createServer(async (req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  const path = new URL(req.url,'http://localhost').pathname;
  try {
    if(req.method==='GET' && files.has(path)){
      const [file,type]=files.get(path);
      res.writeHead(200,{'content-type':type,'cache-control':'no-store'});
      res.end(await readFile(new URL('../public/'+file,import.meta.url)));
      return;
    }
    if(req.method==='GET' && path==='/api/oracle/quote'){
      try { return reply(res,200,await readQuote()); }
      catch { return reply(res,503,{error:'Reflector quote unavailable. Try again later.'}); }
    }
    if(req.method==='POST' && path.startsWith('/api/demo/')){
      // Loopback-only demo; no wallet authority or persistent real records.
      if(req.headers.origin && !['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin)) return reply(res,403,{error:'Origin rejected'});
      if(!(req.headers['content-type']||'').startsWith('application/json')) return reply(res,415,{error:'JSON required'});
      const data=await body(req);
      if(path==='/api/demo/new'){
        if(scenarios.size>=100) return reply(res,429,{error:'Demo capacity reached; restart the local server'});
        const state=newDemo(data.battery);
        scenarios.set(state.id,state);
        return reply(res,201,state);
      }
      if(path==='/api/demo/step'){
        const state=scenarios.get(data.id);
        if(!state) return reply(res,404,{error:'Demo session expired; start a new batch'});
        if(data.revision!==state.history.length) return reply(res,409,{error:'State changed; start a new demo'});
        const next=advanceDemo(state,data);
        scenarios.set(next.id,next);
        return reply(res,200,next);
      }
    }
    reply(res,404,{error:'Not found'});
  } catch(e){reply(res,400,{error:e.message||'Invalid request'});}
});
server.listen(port,'127.0.0.1',()=>console.log('CellBridge simulation: http://127.0.0.1:'+port));
