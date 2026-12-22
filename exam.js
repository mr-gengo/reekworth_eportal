import {init,exam} from '../lib/db.js';
import {wrap,send} from '../lib/http.js';
export default wrap(async(req,res)=>{
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 await init();const e=await exam(String(req.query.id||''));
 if(!e)return send(res,404,{error:'Exam not found'});
 return send(res,200,{id:e.id,title:e.title,subject:e.subject,duration:e.duration});
});

