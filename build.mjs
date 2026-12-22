import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const f of ['index.html','exam.html','admin.html','results.html']) await copyFile(f,'dist/'+f);
await copyFile('public/style.css','dist/style.css');
await copyFile('public/app.js','dist/app.js');

