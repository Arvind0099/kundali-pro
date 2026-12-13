// Fixed-origin N4 Paste bridge. Stored HTML receives no app-origin privileges.
const ORIGIN='https://pastebin.arvind.eu.org';
export const MAX_REPORT_BYTES=850000;
// N4 Paste currently fails (HTTP 500) for content above ~128 KiB, so stored reports are gzip-packed and kept under this.
export const MAX_PASTE_CHARS=110000;
const PACK='KPZ1:';
const EXPIRY=new Set(['1h','24h','7d','30d','never']),ID=/^[A-Za-z0-9_-]{8}$/;
const MARKER='<meta name="kundali-report" content="2.0">';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive'};
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8',...extra}});
export async function boundedText(message,max){
 if(Number(message.headers.get('content-length'))>max)throw new Error('Payload too large');
 if(!message.body)return '';
 const reader=message.body.getReader(),decoder=new TextDecoder();let size=0,out='';
 try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw new Error('Payload too large');}out+=decoder.decode(value,{stream:true});}return out+decoder.decode();}finally{reader.releaseLock();}
}
export async function packReport(html){
 const buf=new Uint8Array(await new Response(new Blob([html]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
 let s='';for(let i=0;i<buf.length;i+=0x8000)s+=String.fromCharCode.apply(null,buf.subarray(i,i+0x8000));
 return PACK+btoa(s);
}
export async function unpackReport(content,max=MAX_REPORT_BYTES){
 if(!content.startsWith(PACK))return content;
 const bin=Uint8Array.from(atob(content.slice(PACK.length)),c=>c.charCodeAt(0));
 return boundedText(new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))),max);
}
export async function reports(request,env={},fetcher=fetch){
 const url=new URL(request.url);
 if(url.pathname==='/api/reports'){
  if(request.method!=='POST')return json({error:'Use POST to create a report link.',code:'method'},405,{Allow:'POST'});
  if(request.headers.get('origin')!==url.origin)return json({error:'Start report sharing from this site.',code:'origin'},403);
  if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'Expected application/json.',code:'type'},415);
  if(env.REPORT_RATE_LIMIT){const {success}=await env.REPORT_RATE_LIMIT.limit({key:'report:'+(request.headers.get('cf-connecting-ip')||'local')});if(!success)return json({error:'Too many sharing requests. Please wait a minute.',code:'rate'},429,{'Retry-After':'60'});}
  let b;try{b=JSON.parse(await boundedText(request,MAX_REPORT_BYTES+32000));}catch(e){return json({error:e.message==='Payload too large'?'Report too large. Download HTML instead.':'Invalid report request.'},e.message==='Payload too large'?413:400);}
  if(b?.consent!==true)return json({error:'Confirm uploading this personal report.',code:'consent'},400);
  if(!EXPIRY.has(b.expiresIn))return json({error:'Choose a supported expiry.',code:'expiry'},400);
  if(typeof b.content!=='string'||!b.content.startsWith('<!doctype html>')||!b.content.includes(MARKER))return json({error:'A generated Kundali report is required.',code:'invalid'},400);
  if(new TextEncoder().encode(b.content).length>MAX_REPORT_BYTES)return json({error:'Report too large. Download HTML instead.',code:'too_large'},413);
  if(/<\s*(?:script|iframe|object|embed|base|form)\b|\son[a-z]+\s*=/i.test(b.content))return json({error:'Active content is not permitted.',code:'invalid'},400);
  const packed=await packReport(b.content);
  if(packed.length>MAX_PASTE_CHARS)return json({error:'Report too large to share. Choose the concise edition or download HTML instead.',code:'too_large'},413);
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
  try{
   const r=await fetcher(ORIGIN+'/api/pastes',{method:'POST',redirect:'manual',signal:c.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({title:String(b.title||'Kundali report').slice(0,100),language:'text',expiresIn:b.expiresIn,content:packed})});
   if(r.status>=300&&r.status<400)throw new Error('Unexpected redirect');
   if(!r.ok)return json({error:r.status===413?'N4 Paste rejected the size. Download HTML instead.':'N4 Paste could not save the report. Try later.',code:r.status===413?'too_large':'upstream'},r.status===413?413:502);
   const data=JSON.parse(await boundedText(r,16000));if(!ID.test(data.id||''))throw new Error('Invalid response');
   const pasteUrl=new URL(data.url||'/'+data.id,ORIGIN);if(pasteUrl.origin!==ORIGIN)throw new Error('Invalid response');
   return json({id:data.id,url:url.origin+'/reports/'+data.id,pasteUrl:pasteUrl.href,expiresAt:data.expiresAt||null},201);
  }catch{return json({error:'Could not confirm the upload. It may have reached N4 Paste; avoid repeated retries. You can still download HTML.',code:'unconfirmed'},502);}finally{clearTimeout(timer);}
 }
 if(url.pathname.startsWith('/reports/')){
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{...headers,Allow:'GET, HEAD'}});
  const id=url.pathname.slice(9);if(!ID.test(id))return new Response('Report not found',{status:404,headers});
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);
  try{
   const r=await fetcher(ORIGIN+'/api/pastes/'+id,{redirect:'manual',signal:c.signal});
   if(r.status>=300&&r.status<400)throw new Error('Unexpected redirect');
   if(r.status===404||r.status===410)return new Response('This report has expired or is no longer available.',{status:404,headers});
   if(!r.ok)throw new Error('Upstream unavailable');
   const data=JSON.parse(await boundedText(r,MAX_REPORT_BYTES+32000));
   if(typeof data.content==='string')data.content=await unpackReport(data.content).catch(()=>'');
   if(typeof data.content!=='string'||!data.content.startsWith('<!doctype html>')||!data.content.includes(MARKER))return new Response('This paste is not a Kundali report.',{status:404,headers});
   return new Response(request.method==='HEAD'?null:data.content,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`sandbox; default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; font-src data: ${url.origin}; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,'Permissions-Policy':'camera=(), microphone=(), geolocation=()'}});
  }catch{return new Response('Report service is temporarily unavailable. Please try again later.',{status:502,headers});}finally{clearTimeout(timer);}
 }
 return null;
}
