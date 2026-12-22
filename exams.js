import {init,db} from '../lib/db.js';
import {wrap,send,body,requireTeacher,uid} from '../lib/http.js';
export default wrap(async(req,res)=>{
 await init();
 if(req.method==='GET'){
  const r=await db().execute('SELECT id,title,subject,duration FROM exams ORDER BY subject,title');
  return send(res,200,{exams:r.rows});
 }
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 if(!requireTeacher(req,res))return;
 const {title,subject,duration,questions}=body(req);
 if(typeof title!=='string'||!title.trim()||title.length>150||typeof subject!=='string'||!subject.trim()||subject.length>100||!Number.isInteger(duration)||duration<10||duration>14400||!Array.isArray(questions)||!questions.length||questions.length>200)
  return send(res,400,{error:'Check exam details and duration (10–14400 seconds).'});
 for(const q of questions){
  if(!q||typeof q.text!=='string'||!q.text.trim()||q.text.length>5000||!Number.isInteger(q.marks)||q.marks<1||q.marks>100||!['mcq','structured'].includes(q.type))
   return send(res,400,{error:'Invalid question or marks.'});
  if(q.type==='mcq'&&(!Array.isArray(q.options)||q.options.length<2||q.options.length>6||q.options.some(o=>typeof o!=='string'||!o.trim()||o.length>1000)||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length))
   return send(res,400,{error:'Invalid MCQ options or correct answer.'});
 }
 const id=uid();
 await db().execute({sql:'INSERT INTO exams VALUES(?,?,?,?,?)',args:[id,title.trim(),subject.trim(),duration,JSON.stringify(questions)]});
 return send(res,201,{id});
});

