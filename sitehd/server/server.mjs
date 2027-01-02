/* Pakistan Drive: your own game and multiplayer server.
   Free, no account, no extra packages. Needs only Node.js 18 or newer (https://nodejs.org, free and open source).
   Start:  node server.mjs            other port:  node server.mjs 9000
   It sends the game files and passes short messages between players in the same room. Nothing is stored. */
import http from 'node:http';import {createHash} from 'node:crypto';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),PORT=+process.argv[2]||+process.env.PORT||8080;
const ROOT=[process.env.GAME,path.join(HERE,'game'),path.join(HERE,'..','sitehd'),path.join(HERE,'..','dist','site')].find(d=>d&&fs.existsSync(path.join(d,'index.html')));
if(!ROOT){console.error('The game files were not found. Keep the folder "sitehd" next to the folder "server".');process.exit(1)}
const TYPE={'.html':'text/html; charset=utf-8','.bin':'application/octet-stream','.js':'text/javascript','.png':'image/png','.ico':'image/x-icon','.json':'application/json','.webmanifest':'application/manifest+json'};
/* tells the page to use this server for rooms */
const TAG="<script>window.PDSRV=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/mqtt'</script>";
const srv=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{r.writeHead(400).end();return}if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,path.normalize(p));
 if(q.method!=='GET'&&q.method!=='HEAD'||!f.startsWith(ROOT+path.sep)||f.split(path.sep).some(s=>s.startsWith('.')&&s.length>1&&!ROOT.includes(s))){r.writeHead(404).end('Not found');return}
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404).end('Not found');return}const x=path.extname(f);if(x==='.html')b=Buffer.from(b.toString('utf8').replace('<meta charset="utf-8">','<meta charset="utf-8">'+TAG));r.writeHead(200,{'Content-Type':TYPE[x]||'application/octet-stream','Content-Length':b.length,'Cache-Control':x==='.bin'?'public, max-age=31536000, immutable':'no-cache','X-Content-Type-Options':'nosniff'});r.end(q.method==='HEAD'?undefined:b)})});
/* ---- a small MQTT 3.1.1 relay over WebSocket: connect, subscribe, publish (QoS 0), last will, ping ---- */
const ALL=new Set(),MAX=200,MSG=16384,RATE=90;
const str=(b,i)=>{if(i+2>b.length)throw 0;const n=b.readUInt16BE(i);if(i+2+n>b.length)throw 0;return[b.toString('utf8',i+2,i+2+n),i+2+n]};
const fits=(s,t)=>{const a=s.split('/'),b=t.split('/');return a.length===b.length&&a.every((x,i)=>x==='+'||x===b[i])};
function frame(s,data,op=2){const n=data.length,h=n<126?Buffer.from([128|op,n]):Buffer.from([128|op,126,n>>8,n&255]);if(!s.destroyed&&s.writableLength<262144)s.write(Buffer.concat([h,data]))}
function mq(type,...p){const b=Buffer.concat(p),L=[];let l=b.length;do{let d=l%128;l=l/128|0;if(l)d|=128;L.push(d)}while(l);return Buffer.concat([Buffer.from([type,...L]),b])}
function send(from,topic,msg){if(!topic.startsWith('pakistandrive/')||topic.length>120)return;const t=Buffer.from(topic),o=mq(0x30,Buffer.from([t.length>>8,t.length&255]),t,msg);for(const c of ALL)if(c!==from&&c.subs.some(s=>fits(s,topic)))frame(c.s,o)}
function packet(c,type,p){const k=type>>4;if(k===1){let[,i]=str(p,0);const fl=p[i+1];i+=4;[,i]=str(p,i);if(fl&4){let t;[t,i]=str(p,i);const n=p.readUInt16BE(i);c.will=[t,Buffer.from(p.subarray(i+2,i+2+Math.min(n,200)))]}c.on=true;frame(c.s,mq(0x20,Buffer.from([0,0])))}
 else if(!c.on)throw 0;else if(k===3){const now=Date.now();if(now-c.t0>1000){c.t0=now;c.n=0}if(++c.n>RATE)return;const[t,i]=str(p,0);send(c,t,p.subarray(i))}
 else if(k===8){let i=2;const ok=[];while(i<p.length){let t;[t,i]=str(p,i);i++;if(t.startsWith('pakistandrive/v1/')&&!t.includes('#')&&t.split('/')[2]!=='+'&&c.subs.length<8){c.subs.push(t);ok.push(0)}else ok.push(128)}frame(c.s,mq(0x90,p.subarray(0,2),Buffer.from(ok)))}
 else if(k===12)frame(c.s,mq(0xD0));else if(k===14){c.will=null;c.s.end()}}
srv.on('upgrade',(q,s)=>{const key=q.headers['sec-websocket-key'];if(!q.url.startsWith('/mqtt')||!key||ALL.size>=MAX){s.end('HTTP/1.1 400 Bad Request\r\n\r\n');return}
 s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+(/mqtt/.test(q.headers['sec-websocket-protocol']||'')?'\r\nSec-WebSocket-Protocol: mqtt':'')+'\r\n\r\n');s.setNoDelay(true);s.setTimeout(60000,()=>s.destroy());
 const c={s,subs:[],on:false,will:null,t0:0,n:0};ALL.add(c);let w=Buffer.alloc(0),m=Buffer.alloc(0);const gone=()=>{if(!ALL.delete(c))return;if(c.will)send(c,c.will[0],c.will[1]);note()};
 s.on('data',d=>{try{w=Buffer.concat([w,d]);for(;;){if(w.length<6)break;const op=w[0]&15;let n=w[1]&127,i=2;if(!(w[1]&128)||n===127)throw 0;if(n===126){if(w.length<8)break;n=w.readUInt16BE(2);i=4}if(n>MSG)throw 0;if(w.length<i+4+n)break;const k=w.subarray(i,i+4),b=Buffer.from(w.subarray(i+4,i+4+n));for(let j=0;j<n;j++)b[j]^=k[j&3];w=w.subarray(i+4+n);if(op===8){s.end();return}if(op===9){frame(s,b,10);continue}if(op===10)continue;m=Buffer.concat([m,b]);if(m.length>65536)throw 0;
   for(;;){let l=0,u=1,j=1,z;if(m.length<2)break;do{if(j>4)throw 0;if(j>=m.length){z=-1;break}z=m[j++];l+=(z&127)*u;u*=128}while(z&128);if(z===-1)break;if(l>MSG)throw 0;if(m.length<j+l)break;const ty=m[0],p=m.subarray(j,j+l);m=m.subarray(j+l);packet(c,ty,p)}}}catch{s.destroy()}});
 s.on('close',gone);s.on('error',()=>s.destroy());note()});
let nt;function note(){clearTimeout(nt);nt=setTimeout(()=>console.log(new Date().toLocaleTimeString()+'  players connected: '+ALL.size),400)}
srv.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port '+PORT+' is already in use. Try:  node server.mjs '+(PORT+1):e.message);process.exit(1)});
srv.listen(PORT,()=>{const ips=Object.values(os.networkInterfaces()).flat().filter(a=>a&&a.family==='IPv4'&&!a.internal).map(a=>a.address);console.log('\nPakistan Drive is running.\n\n  On this computer:        http://localhost:'+PORT+ips.map(i=>'\n  Friends on the same Wi-Fi: http://'+i+':'+PORT).join('')+'\n\nOpen the link, choose Friends, New room, and give the code to your friends.\nKeep this window open. Close it to stop the server.\n')});
