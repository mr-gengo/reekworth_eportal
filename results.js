import {init,db,exam,grade} from '../lib/db.js';
import {wrap,send,body,requireTeacher} from '../lib/http.js';
export default wrap(async(req,res)=>{
 if(!requireTeacher(req,res))return;
 await init();
 if(req.method==='GET'){
  await db().execute('UPDATE attempts SET submitted=1 WHERE deadline<=unixepoch() AND submitted=0');
  const r=await db().execute('SELECT id,exam_id,email,answers,marks FROM attempts WHERE submitted=1 ORDER BY email');
  const out=[];
  for(const a of r.rows){
   const e=await exam(a.exam_id),answers=JSON.parse(a.answers),marks=JSON.parse(a.marks);
   out.push({id:a.id,email:a.email,title:e.title,questions:e.questions,answers,marks,grade:grade(e.questions,answers,marks)});
  }
  return send(res,200,{results:out});
 }
 if(req.method==='POST'){
  const {id,index,mark}=body(req);
  const r=await db().execute({sql:'SELECT * FROM attempts WHERE id=? AND submitted=1',args:[String(id||'')]});
  if(!r.rows.length)return send(res,404,{error:'Completed attempt not found'});
  const e=await exam(r.rows[0].exam_id),q=e.questions[index];
  if(!Number.isInteger(index)||!q||q.type!=='structured'||!Number.isInteger(mark)||mark<0||mark>q.marks)return send(res,400,{error:'Invalid mark'});
  await db().execute({sql:'UPDATE attempts SET marks=json_set(marks,?,?) WHERE id=?',args:['$.'+index,mark,id]});
  return send(res,200,{ok:true});
 }
 return send(res,405,{error:'Method not allowed'});
});

