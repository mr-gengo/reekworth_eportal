import {createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
export const uid=()=>randomBytes(32).toString('hex');
export function send(res,status,data){res.setHeader('Cache-Control','no-store');return res.status(status).json(data);}
export function method(req,m){return req.method===m;}
export function body(req){return typeof req.body==='string'?JSON.parse(req.body):req.body||{};}
function secret(){if(!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length<32) throw Error('Configure SESSION_SECRET');return process.env.SESSION_SECRET;}
function sign(s){return createHmac('sha256',secret()).update(s).digest('hex');}
export function equal(a,b){const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y);}
export function cookie(){const p=String(Math.floor(Date.now()/1000)+28800);return p+'.'+sign(p);}
export function teacher(req){
 const v=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('teacher='))?.slice(8)||'';
 const [p,s]=v.split('.');return !!p&&!!s&&Number(p)>Date.now()/1000&&equal(sign(p),s);
}
export function requireTeacher(req,res){if(!teacher(req)){send(res,401,{error:'Teacher sign-in required'});return false;}return true;}
export function sameOrigin(req){
 const origin=req.headers.origin;
 if(!origin)return true;
 try{return new URL(origin).host===req.headers.host;}catch{return false;}
}
export function bearer(req){return (req.headers.authorization||'').replace(/^Bearer /,'');}
export function wrap(fn){return async(req,res)=>{try{
 if(req.method!=='GET'&&!sameOrigin(req))return send(res,403,{error:'Invalid origin'});
 await fn(req,res);
 }catch(e){console.error(e);return send(res,500,{error:'Server error. Check server configuration.'});}};}

