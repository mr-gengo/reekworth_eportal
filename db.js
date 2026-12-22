import {createClient} from '@libsql/client/web';
import {seedQuestions} from './seed.js';
let client, ready;
export function db(){
 if(!client){
  if(!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) throw Error('Database is not configured');
  client=createClient({url:process.env.TURSO_DATABASE_URL,authToken:process.env.TURSO_AUTH_TOKEN});
 }
 return client;
}
export async function init(){
 if(!ready) ready=(async()=>{
  const c=db();
  await c.batch([
   "CREATE TABLE IF NOT EXISTS exams (id TEXT PRIMARY KEY,title TEXT NOT NULL,subject TEXT NOT NULL,duration INTEGER NOT NULL,questions TEXT NOT NULL)",
   "CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY,exam_id TEXT NOT NULL,email TEXT NOT NULL,token TEXT UNIQUE NOT NULL,deadline INTEGER NOT NULL,answers TEXT NOT NULL DEFAULT '[]',submitted INTEGER NOT NULL DEFAULT 0,marks TEXT NOT NULL DEFAULT '{}', UNIQUE(exam_id,email))"
  ],'write');
  await c.execute({sql:'INSERT OR IGNORE INTO exams VALUES(?,?,?,?,?)',args:['computer-holiday','Computer Studies Holiday Exam','Computer Studies',60,JSON.stringify(seedQuestions)]});
 })().catch(e=>{ready=null;throw e});
 return ready;
}
export async function exam(id){
 const r=await db().execute({sql:'SELECT * FROM exams WHERE id=?',args:[id]});
 if(!r.rows.length) return null;
 const e=r.rows[0];return {...e,questions:JSON.parse(e.questions)};
}
export function publicQuestion(q){
 return {type:q.type,text:q.text,marks:q.marks,...(q.type==='mcq'?{options:q.options}:{})};
}
export function grade(questions,answers,marks){
 let automatic=0,manual=0,total=0,pending=0;
 questions.forEach((q,i)=>{
  total+=q.marks;
  if(q.type==='mcq'){if(answers[i]===q.correct) automatic+=q.marks;}
  else if(Object.hasOwn(marks,i)) manual+=marks[i];
  else if(answers[i] && String(answers[i]).trim()) pending++;
 });
 return {automatic,manual,total,pending,score:automatic+manual};
}

