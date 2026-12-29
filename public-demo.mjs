import {spawn,spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {icon192,icon512} from './icon-assets.mjs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
writeFileSync(join(root,'public','icon-192.png'),Buffer.from(icon192,'base64'));writeFileSync(join(root,'public','icon-512.png'),Buffer.from(icon512,'base64'));
const external=process.env.RENDER_EXTERNAL_URL||process.env.DEMO_HTTPS_ORIGIN;
if(!external||!external.startsWith('https://'))throw Error('A verified HTTPS demo origin is required.');
const u=new URL(external);if(u.protocol!=='https:'||u.pathname!=='/'||u.search||u.hash||u.username||u.password)throw Error('Invalid demo HTTPS origin.');
for(const v of ['DEMO_PRINCIPAL_PASSWORD','DEMO_TEACHER_PASSWORD','DEMO_STUDENT_PASSWORD'])if(!process.env[v]||process.env[v].length<12)throw Error(v+' is required and must contain at least 12 characters.');
const dir=mkdtempSync(join(tmpdir(),'school-public-fictional-demo-')),db=join(dir,'full-school-demo.sqlite');
const env={...process.env,SCHOOL_DATA_DIR:dir,SCHOOL_DB:db,SCHOOL_HOST:'0.0.0.0',SCHOOL_ORIGIN:u.origin,SCHOOL_SECURE_COOKIE:'1',PORT:process.env.PORT||'10000'};
delete env.OPENROUTER_API_KEY;delete env.SCHOOL_INITIAL_PASSWORD;
const seeded=spawnSync(process.execPath,[join(root,'seed-full-demo.mjs'),db],{cwd:root,env,stdio:'inherit'});
if(seeded.status!==0){rmSync(dir,{recursive:true,force:true});process.exit(seeded.status||1)}
const child=spawn(process.execPath,[join(root,'server.mjs'),'--demo'],{cwd:root,env,stdio:'inherit'});
child.on('exit',code=>{rmSync(dir,{recursive:true,force:true});process.exitCode=code||0});child.on('error',()=>{rmSync(dir,{recursive:true,force:true});process.exitCode=1});
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>child.kill());

