import {init,db,exam} from '../lib/db.js';
import {wrap,send,body,uid} from '../lib/http.js';
import {attempt,view} from '../lib/attempt.js';
export default wrap(async(req,res)=>{
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 await init();const b=body(req);
 if(b.action==='resume'){
  const a=await attempt(req);if(!a)return send(res,401,{error:'Session expired'});
  return send(res,200,await view(a));
 }
 const email=String(b.email||'').trim().toLowerCase();
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(res,400,{error:'Enter a valid email'});
 const e=await exam(String(b.examId||''));if(!e)return send(res,404,{error:'Exam not found'});
 const token=uid(),id=uid();
 const r=await db().execute({sql:'INSERT OR IGNORE INTO attempts(id,exam_id,email,token,deadline,answers) VALUES(?,?,?,?,unixepoch()+?,?)',args:[id,e.id,email,token,e.duration,JSON.stringify(e.questions.map(()=>null))]});
 if(!r.rowsAffected)return send(res,409,{error:'This email has already started this exam.'});
 const a=await attempt({headers:{authorization:'Bearer '+token}});
 return send(res,201,{token,...await view(a)});
});

