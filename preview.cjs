const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'dist');
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',txt:'text/plain; charset=utf-8',xml:'application/xml; charset=utf-8',svg:'image/svg+xml',png:'image/png',ico:'image/x-icon',webmanifest:'application/manifest+json'};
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
http.createServer((req,res)=>{
  let pathname;
  try{pathname=new URL(req.url,'http://localhost').pathname;}catch{res.writeHead(400,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Bad request');}
  const result=resolveRequest(pathname==='/'?'/index.html':pathname);
  if(result.status===301){res.writeHead(301,{Location:result.location});return res.end();}
  if(result.status!==200){res.writeHead(result.status,{'Content-Type':'text/plain; charset=utf-8'});return res.end(result.status===403?'Forbidden':'Not found');}
  res.setHeader('Content-Type',types[path.extname(result.file).slice(1).toLowerCase()]||'application/octet-stream');
  fs.createReadStream(result.file).pipe(res);
}).listen(4173,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4173'));
