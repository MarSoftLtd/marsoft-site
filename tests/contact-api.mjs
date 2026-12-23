import assert from 'node:assert/strict';import http from 'node:http';import net from 'node:net';import {randomUUID} from 'node:crypto';import {contactHandler} from '../server/contact.mjs';
const messages=[];const smtp=net.createServer(socket=>{
  socket.write('220 local-test ESMTP\r\n');let buffer='',inData=false,data='';
  socket.on('data',chunk=>{buffer+=chunk.toString();let split;while((split=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,split);buffer=buffer.slice(split+2);if(inData){if(line==='.'){messages.push(data);data='';inData=false;socket.write('250 queued locally\r\n');}else data+=line+'\r\n';continue;}if(/^EHLO|HELO/.test(line))socket.write('250-local-test\r\n250 SIZE 20000\r\n');else if(/^DATA/.test(line)){inData=true;socket.write('354 send data\r\n');}else if(/^QUIT/.test(line)){socket.end('221 bye\r\n');}else socket.write('250 ok\r\n');}});
});
await new Promise(r=>smtp.listen(0,'127.0.0.1',r));
const env={SMTP_HOST:'127.0.0.1',SMTP_PORT:String(smtp.address().port),SMTP_FROM:'site@example.test',SMTP_ALLOW_LOCAL:'true',CONTACT_TEST_TO:'capture@example.test'};
const server=http.createServer((req,res)=>contactHandler(req,res,()=>{res.writeHead(404);res.end();},env));await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`;const payload={name:'Local Test',email:'visitor@example.test',topic:'support',app:'timeguard',message:'Synthetic local SMTP integration check.',acknowledge:true,lang:'ro'};
const post=(body=payload,origin=base,key=randomUUID())=>fetch(base+'/api/contact',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(body)});
try{
  assert.equal((await (await fetch(base+'/api/contact/status')).json()).configured,true);
  assert.equal((await post(payload,'https://different.example')).status,403);
  assert.equal((await post({...payload,app:'unknown'})).status,400);
  assert.equal((await post({...payload,topic:'deletion'})).status,400);
  assert.equal((await post({...payload,acknowledge:false})).status,400);
  assert.equal((await post({...payload,email:'bad\r\nBcc: other@example.test'})).status,400);
  const key=randomUUID();const first=await post(payload,base,key);assert.equal(first.status,200);const receipt=await first.json();assert(receipt.ok&&receipt.reference);
  const repeated=await(await post(payload,base,key)).json();assert.equal(receipt.reference,repeated.reference);assert.equal(messages.length,1);
  assert.match(messages[0],/capture@example.test/);assert.match(messages[0],/visitor@example.test/);assert.match(messages[0],/Synthetic local SMTP integration check/);assert.match(messages[0],/timeguard/);
  const saved=env.SMTP_HOST;env.SMTP_HOST='';assert.equal((await post()).status,503);env.SMTP_HOST=saved;
  for(let i=0;i<4;i++)assert.equal((await post()).status,200);
  assert.equal((await post()).status,429);
  console.log('PASS: local SMTP delivery, app selection, origin validation, input validation, explicit consent, idempotency, disabled-delivery behavior and rate limiting. No external email sent.');
}finally{await new Promise(r=>server.close(r));await new Promise(r=>smtp.close(r));}
