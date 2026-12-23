import nodemailer from 'nodemailer';
import {randomUUID} from 'node:crypto';
export const recipient='marsoft.office@gmail.com';
const apps=new Set(['vitaguard','timeguard','radio-style','calendar-ortodox','povesti','cuvant-ortodox','calendar-simplu','memoriai','qr-scanner','sleep-tight-baby']);
const topics=new Set(['support','partnership','general','privacy']);
const attempts=new Map();const sent=new Map();const pending=new Set();
export function configured(env=process.env){return Boolean(env.SMTP_HOST&&env.SMTP_FROM&&(env.SMTP_USER&&env.SMTP_PASS||env.SMTP_ALLOW_LOCAL==='true'&&['127.0.0.1','localhost','::1'].includes(env.SMTP_HOST)));}
const reply=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
export async function contactHandler(req,res,next,env=process.env){
  const url=(req.url||'').split('?')[0];if(!['/api/contact','/api/contact/status'].includes(url)){next?.();return;}
  if(url.endsWith('/status')){if(req.method!=='GET')return reply(res,405,{error:'method'});return reply(res,200,{configured:configured(env)});}
  if(req.method!=='POST')return reply(res,405,{error:'method'});
  const origin=req.headers.origin;const host=req.headers.host;
  if(!origin||!host)return reply(res,403,{error:'origin'});
  try{const parsed=new URL(origin);if(parsed.host!==host||!['http:','https:'].includes(parsed.protocol))return reply(res,403,{error:'origin'});}catch{return reply(res,403,{error:'origin'});}
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reply(res,415,{error:'content-type'});
  let raw='';try{for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>20000)return reply(res,413,{error:'size'});}}catch{return reply(res,400,{error:'body'});}
  let data;try{data=JSON.parse(raw);}catch{return reply(res,400,{error:'json'});}
  if(!data||typeof data!=='object'||Array.isArray(data))return reply(res,400,{error:'validation'});
  const clean=k=>typeof data[k]==='string'?data[k].trim():'';
  const name=clean('name'),email=clean('email'),topic=clean('topic'),app=clean('app'),message=clean('message');
  if(clean('website'))return reply(res,400,{error:'validation'});
  if(!name||name.length>100||/[\r\n]/.test(name)||email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)||!topics.has(topic)||app&&!apps.has(app)||topic==='support'&&!app||message.length<15||message.length>6000||data.acknowledge!==true)return reply(res,400,{error:'validation'});
  const key=req.headers['idempotency-key'];if(typeof key!=='string'||!/^[a-zA-Z0-9-]{16,80}$/.test(key))return reply(res,400,{error:'idempotency'});
  const now=Date.now();for(const [k,v] of sent)if(v.expires<now)sent.delete(k);for(const [k,v] of attempts)if(v.reset<now)attempts.delete(k);
  if(sent.has(key))return reply(res,200,{ok:true,reference:sent.get(key).reference});
  if(pending.has(key))return reply(res,409,{error:'pending'});
  const ip=req.socket.remoteAddress||'unknown';const limit=attempts.get(ip)||{count:0,reset:now+3600000};
  if(limit.count>=5)return reply(res,429,{error:'rate-limit'});
  if(!configured(env))return reply(res,503,{error:'not-configured'});
  limit.count++;attempts.set(ip,limit);pending.add(key);
  if(limit.count===1)setTimeout(()=>{if(attempts.get(ip)===limit)attempts.delete(ip);},3600000).unref();
  try{
    const port=Number(env.SMTP_PORT||587);const local=env.SMTP_ALLOW_LOCAL==='true'&&['127.0.0.1','localhost','::1'].includes(env.SMTP_HOST);
    const transport=nodemailer.createTransport({host:env.SMTP_HOST,port,secure:port===465,requireTLS:!local&&port!==465,auth:env.SMTP_USER?{user:env.SMTP_USER,pass:env.SMTP_PASS}:undefined,connectionTimeout:8000,socketTimeout:12000,tls:{minVersion:'TLSv1.2'}});
    const reference=randomUUID();
    const result=await transport.sendMail({from:env.SMTP_FROM,to:local&&env.CONTACT_TEST_TO?env.CONTACT_TEST_TO:recipient,replyTo:{name,address:email},subject:`[MarSoft / ${topic}${app?' / '+app:''}] ${reference.slice(0,8)}`,text:`Name: ${name}\nReply email: ${email}\nTopic: ${topic}\nApp: ${app||'MarSoft'}\nLanguage: ${data.lang==='en'?'en':'ro'}\nReference: ${reference}\n\n${message}`,disableFileAccess:true,disableUrlAccess:true});
    transport.close();if(!result.accepted?.length)throw new Error('Rejected');
    const receipt={reference,expires:Date.now()+3600000};sent.set(key,receipt);setTimeout(()=>{if(sent.get(key)===receipt)sent.delete(key);},3600000).unref();return reply(res,200,{ok:true,reference});
  }catch{return reply(res,502,{error:'delivery'});}finally{pending.delete(key);}
}
