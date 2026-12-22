import {wrap,send,body,equal,cookie,teacher} from '../lib/http.js';
export default wrap(async(req,res)=>{
 if(req.method==='GET')return send(res,200,{authenticated:teacher(req)});
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 const {password,logout}=body(req);
 if(logout){res.setHeader('Set-Cookie','teacher=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return send(res,200,{ok:true});}
 if(!process.env.ADMIN_PASSWORD || !equal(password,process.env.ADMIN_PASSWORD))return send(res,401,{error:'Invalid password'});
 res.setHeader('Set-Cookie','teacher='+cookie()+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'+(process.env.NODE_ENV==='production'?'; Secure':''));
 return send(res,200,{ok:true});
});

