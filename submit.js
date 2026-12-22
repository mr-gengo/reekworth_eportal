import {init,db,exam} from '../lib/db.js';
import {wrap,send,body} from '../lib/http.js';
import {attempt,view} from '../lib/attempt.js';
export default wrap(async(req,res)=>{
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 await init();const a=await attempt(req);
 if(!a)return send(res,401,{error:'Invalid exam session'});
 const b=body(req);
 if(a.submitted||a.deadline<=a.now)return send(res,200,await view(a));
 if(b.action==='finish'){
  await db().execute({sql:'UPDATE attempts SET submitted=1 WHERE id=?',args:[a.id]});
 }else if(b.action==='save'){
  const e=await exam(a.exam_id),i=b.index,q=e.questions[i];
  if(!Number.isInteger(i)||!q||(q.type==='mcq'&&(!Number.isInteger(b.answer)||b.answer<0||b.answer>=q.options.length))||(q.type==='structured'&&(typeof b.answer!=='string'||b.answer.length>10000)))
   return send(res,400,{error:'Invalid answer'});
  const r=await db().execute({sql:"UPDATE attempts SET answers=json_set(answers,?,json(?)) WHERE id=? AND submitted=0 AND deadline>unixepoch()",args:['$['+i+']',JSON.stringify(b.answer),a.id]});
  if(!r.rowsAffected)return send(res,409,{error:'Time expired. Resume to see your result.'});
  return send(res,200,{saved:true});
 }else return send(res,400,{error:'Invalid action'});
 return send(res,200,await view(await attempt(req)));
});

