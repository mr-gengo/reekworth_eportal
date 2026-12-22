import {db,exam,publicQuestion,grade} from './db.js';
import {bearer} from './http.js';
export async function attempt(req){
 const token=bearer(req);
 if(!/^[a-f0-9]{64}$/.test(token))return null;
 const r=await db().execute({sql:'SELECT *,unixepoch() AS now FROM attempts WHERE token=?',args:[token]});
 return r.rows[0]||null;
}
export async function view(a){
 const e=await exam(a.exam_id);
 const answers=JSON.parse(a.answers),marks=JSON.parse(a.marks);
 if(a.submitted||a.deadline<=a.now){
  if(!a.submitted)await db().execute({sql:'UPDATE attempts SET submitted=1 WHERE id=?',args:[a.id]});
  const g=grade(e.questions,answers,marks);
  return {completed:true,grade:g,title:e.title};
 }
 return {completed:false,title:e.title,remaining:a.deadline-a.now,questions:e.questions.map(publicQuestion),answers};
}

