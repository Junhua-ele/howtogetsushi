const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'dist');
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',txt:'text/plain; charset=utf-8',xml:'application/xml; charset=utf-8',svg:'image/svg+xml',png:'image/png',ico:'image/x-icon',webmanifest:'application/manifest+json'};
const eventsPath='/api/_site/events';
const eventsDir=path.join(__dirname,'.shipsite-data');
const eventsFile=path.join(eventsDir,'shipsite_events.jsonl');
const eventName=/^[a-z][a-z0-9_]{1,39}$/;
const reservedNames=new Set(['checkout_completed','checkout_started','purchase','refund']);
const maxBodyBytes=8192;
const maxPropsChars=2048;
const maxPathChars=512;
const retainMs=90*24*60*60*1000;
function resolveRequest(pathname){
  let target;
  try{target=path.resolve(root,decodeURIComponent(pathname).replace(/^\/+/,''));}catch{return {status:400};}
  if(target!==root&&!target.startsWith(root+path.sep))return {status:403};
  let stat;
  try{stat=fs.statSync(target);}catch{return {status:404};}
  if(stat.isDirectory()){
    if(!pathname.endsWith('/'))return {status:301,location:pathname+'/'};
    const index=path.join(target,'index.html');
    if(fs.existsSync(index)&&fs.statSync(index).isFile())return {status:200,file:index};
    return {status:404};
  }
  if(stat.isFile())return {status:200,file:target};
  return {status:404};
}
function eventDatabase(env){
  const candidates=[env&&env.DB,globalThis.env&&globalThis.env.DB,globalThis.DB];
  for(const db of candidates){if(db&&typeof db.prepare==='function')return db;}
  return null;
}
async function storeEvent(row,env){
  const db=eventDatabase(env);
  if(db){
    await db.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)').bind(row.id,row.name,row.path,row.props,row.occurred_at,row.sid).run();
    try{await db.prepare('DELETE FROM shipsite_events WHERE occurred_at < ?').bind(new Date(Date.now()-retainMs).toISOString()).run();}catch{}
    return 'd1';
  }
  await fs.promises.mkdir(eventsDir,{recursive:true});
  await fs.promises.appendFile(eventsFile,JSON.stringify(row)+'\n','utf8');
  return 'file';
}
function readBody(req){
  return new Promise((resolve,reject)=>{
    let size=0,tooLarge=false;const chunks=[];
    req.on('data',chunk=>{
      if(tooLarge)return;
      size+=chunk.length;
      if(size>maxBodyBytes){tooLarge=true;chunks.length=0;return;}
      chunks.push(chunk);
    });
    req.on('end',()=>{if(tooLarge)reject(new Error('too_large'));else resolve(Buffer.concat(chunks).toString('utf8'));});
    req.on('error',reject);
  });
}
function normalizeEvent(payload){
  if(!payload||typeof payload!=='object'||Array.isArray(payload))return {error:'body'};
  const name=payload.name;
  if(typeof name!=='string'||!eventName.test(name)||reservedNames.has(name))return {error:'name'};
  const pagePath=payload.path;
  if(typeof pagePath!=='string'||pagePath.charAt(0)!=='/'||pagePath.length>maxPathChars)return {error:'path'};
  let props=null;
  if(payload.props!==undefined&&payload.props!==null){
    if(typeof payload.props!=='object'||Array.isArray(payload.props))return {error:'props'};
    const serialized=JSON.stringify(payload.props);
    if(typeof serialized!=='string'||serialized.length>maxPropsChars)return {error:'props'};
    props=serialized;
  }
  let sid=null;
  if(typeof payload.sid==='string'&&/^[a-f0-9]{16}$/.test(payload.sid))sid=payload.sid;
  let occurredAt;
  if(payload.occurred_at===undefined||payload.occurred_at===null||payload.occurred_at===''){
    occurredAt=new Date().toISOString();
  }else{
    const parsed=typeof payload.occurred_at==='string'?Date.parse(payload.occurred_at):NaN;
    if(Number.isNaN(parsed))return {error:'occurred_at'};
    occurredAt=new Date(parsed).toISOString();
  }
  return {row:{id:'evt_'+crypto.randomBytes(8).toString('hex'),name,path:pagePath,props,occurred_at:occurredAt,sid}};
}
function sendJson(res,status,body){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
async function handleEvents(req,res,env){
  if(req.method!=='POST'){
    res.setHeader('Allow','POST');
    return sendJson(res,405,{ok:false,error:'method'});
  }
  let raw;
  try{raw=await readBody(req);}catch{return sendJson(res,400,{ok:false,error:'body'});}
  let payload;
  try{payload=JSON.parse(raw);}catch{return sendJson(res,400,{ok:false,error:'json'});}
  const normalized=normalizeEvent(payload);
  if(normalized.error)return sendJson(res,400,{ok:false,error:normalized.error});
  try{await storeEvent(normalized.row,env);}catch(err){console.error('shipsite_events: store failed',err&&err.message);return sendJson(res,500,{ok:false,error:'store'});}
  res.writeHead(204,{'Cache-Control':'no-store'});
  res.end();
}
async function handleRequest(req,res,env){
  let pathname;
  try{pathname=new URL(req.url,'http://localhost').pathname;}catch{res.writeHead(400,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Bad request');}
  if(pathname===eventsPath)return handleEvents(req,res,env);
  const result=resolveRequest(pathname==='/'?'/index.html':pathname);
  if(result.status===301){res.writeHead(301,{Location:result.location});return res.end();}
  if(result.status!==200){res.writeHead(result.status,{'Content-Type':'text/plain; charset=utf-8'});return res.end(result.status===403?'Forbidden':'Not found');}
  res.setHeader('Content-Type',types[path.extname(result.file).slice(1).toLowerCase()]||'application/octet-stream');
  fs.createReadStream(result.file).pipe(res);
}
const port=Number(process.env.PORT)||4173;
http.createServer((req,res)=>{handleRequest(req,res,globalThis.env).catch(err=>{console.error('shipsite: request failed',err&&err.message);if(!res.headersSent)res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'});res.end('Server error');});}).listen(port,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:'+port));
module.exports={handleRequest,handleEvents,storeEvent};
