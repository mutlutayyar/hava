// Web Push gönderir (RFC 8291, 8292). Kod HAVA adlı gizli anahtardan gelir; günlüğe hiçbir parçası yazılmaz.
import crypto from 'node:crypto';
import '../../bildirim.js';
const {HAVA,TUR,YER_TEST}=process.env,b=s=>Buffer.from(s,'base64url'),u=x=>Buffer.from(x).toString('base64url');
const H=globalThis.havaBildirim;let m={t:'Günün havası hazır',b:'Tahmini görmek için dokun.'};
for(let i=0;i<3;i++)try{const r=await fetch(H.url(H.ana),{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);m=H.metin(await r.json(),H.ana.name,TUR);break}catch{await new Promise(r=>setTimeout(r,3000*(i+1)))}
console.log(m.t,'|',m.b);
if(!HAVA){console.log('HAVA anahtarı henüz eklenmemiş, bildirim gönderilmedi.');process.exit(0)}
let s;try{s=JSON.parse(b(HAVA.trim()).toString());if(!s.e||!s.p||!s.a||!s.k?.d)throw 0}catch{console.error('HAVA anahtarı okunamadı. Uygulamadan kodu yeniden kopyala.');process.exit(1)}
const host=new URL(s.e);
if(!YER_TEST&&!(host.protocol==='https:'&&host.hostname.endsWith('.push.apple.com'))){console.error('Adres Apple bildirim adresi değil.');process.exit(1)}
const sifrele=(metin,ua,auth)=>{const e=crypto.createECDH('prime256v1'),as=e.generateKeys(),salt=crypto.randomBytes(16),hk=(ikm,sl,info,n)=>Buffer.from(crypto.hkdfSync('sha256',ikm,sl,info,n));
 const ikm=hk(e.computeSecret(ua),auth,Buffer.concat([Buffer.from('WebPush: info\0'),ua,as]),32),key=hk(ikm,salt,'Content-Encoding: aes128gcm\0',16),iv=hk(ikm,salt,'Content-Encoding: nonce\0',12);
 const c=crypto.createCipheriv('aes-128-gcm',key,iv),g=Buffer.concat([c.update(Buffer.concat([Buffer.from(metin),Buffer.from([2])])),c.final(),c.getAuthTag()]),rs=Buffer.alloc(4);rs.writeUInt32BE(4096);
 return Buffer.concat([salt,rs,Buffer.from([as.length]),as,g])};
const jwt=()=>{const q=u(JSON.stringify({typ:'JWT',alg:'ES256'}))+'.'+u(JSON.stringify({aud:host.origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:'https://mutlutayyar.github.io/hava/'}));
 return q+'.'+u(crypto.sign('sha256',Buffer.from(q),{key:crypto.createPrivateKey({key:{kty:'EC',crv:'P-256',x:s.k.x,y:s.k.y,d:s.k.d},format:'jwk'}),dsaEncoding:'ieee-p1363'}))};
const pub=u(Buffer.concat([Buffer.from([4]),b(s.k.x),b(s.k.y)]));
for(let i=0;;i++){let r;try{r=await fetch(s.e,{method:'POST',headers:{TTL:'10800',Urgency:'high',Topic:TUR,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',Authorization:`vapid t=${jwt()}, k=${pub}`},body:sifrele(JSON.stringify({k:TUR,...m}),b(s.p),b(s.a)),signal:AbortSignal.timeout(20000)})}catch{r={status:0,text:async()=>''}}
 if(r.status>=200&&r.status<300){console.log('Gönderildi.');break}
 const neden=((await r.text()).match(/"reason"\s*:\s*"(\w+)"/)||[])[1]||'';
 if((r.status&&r.status<500&&r.status!==429)||i>=3){console.error('Gönderilemedi:',r.status,neden,[404,410].includes(r.status)?'Uygulama silinmiş ya da bildirim kapatılmış. Uygulamadan yeni kod al.':'');process.exit(1)}
 await new Promise(r=>setTimeout(r,10000*(i+1)))}
