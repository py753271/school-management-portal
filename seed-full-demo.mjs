import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scryptSync} from 'node:crypto';
import {readFileSync,mkdirSync,existsSync,renameSync,rmSync,chmodSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=dirname(fileURLToPath(import.meta.url));
for(const key of ['DEMO_PRINCIPAL_PASSWORD','DEMO_TEACHER_PASSWORD','DEMO_STUDENT_PASSWORD'])if(!process.env[key]||process.env[key].length<12)throw Error(key+' must contain at least 12 characters.');
const target=resolve(process.argv[2]||join(ROOT,'data','full-school-demo.sqlite'));
if(!target.endsWith('full-school-demo.sqlite'))throw Error('Refusing to seed any database except a distinct full-school-demo.sqlite.');
if(existsSync(target)){if(process.argv.includes('--if-missing')){console.log('Full demo already exists. Existing records preserved.');process.exit(0)}throw Error('Refusing to overwrite existing full demo. Use a new directory.')}
mkdirSync(dirname(target),{recursive:true,mode:0o700});
const temp=target+'.seed-'+randomBytes(6).toString('hex');const db=new DatabaseSync(temp);
const stmt=new Map();const prep=s=>{if(!stmt.has(s))stmt.set(s,db.prepare(s));return stmt.get(s)};
const run=(s,...p)=>prep(s).run(...p),ins=(s,...p)=>Number(run(s,...p).lastInsertRowid),get=(s,...p)=>prep(s).get(...p);
const pass=s=>{const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(s,salt,64).toString('hex')};
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const date=(offset)=>new Date(Date.parse(today+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
const days=[];for(let off=0;days.length<180;off--){let d=date(off);if(off===0||new Date(d+'T00:00:00Z').getUTCDay()!==0)days.push(d)}
days.reverse();
const subjects=['Mathematics','English','Hindi','Science','Social Science','Computer Science','Art','Physical Education'];
const teachers=[],studentIds=[],classIds=[],allAssignments=[],examIds=[];
try{
 db.exec('PRAGMA journal_mode=DELETE; PRAGMA foreign_keys=ON;');db.exec(readFileSync(join(ROOT,'schema.sql'),'utf8'));
 db.exec('BEGIN IMMEDIATE');
 const school=ins('INSERT INTO school(code,name,year) VALUES(?,?,?)','DEMO','Example Demo School \u00b7 Full fictional demo',today.slice(0,4)+'\u2013'+(Number(today.slice(0,4))+1));
 const principal=ins('INSERT INTO users(school_id,role,login,name,password_hash) VALUES(?,?,?,?,?)',school,'principal','principal','Demo Principal',pass(process.env.DEMO_PRINCIPAL_PASSWORD));
 const teacherHash=pass(process.env.DEMO_TEACHER_PASSWORD),studentHash=pass(process.env.DEMO_STUDENT_PASSWORD);
 const subjectIds=subjects.map(s=>ins('INSERT INTO subjects(school_id,name) VALUES(?,?)',school,s));
 for(let group=0;group<4;group++)for(let j=0;j<8;j++){
  const login=group===2&&j===1?'teacher':('T-'+(group+1)+'-'+(j+1));
  const name=group===2&&j===1?'Demo Teacher (Class 8A)':('Demo Teacher '+String(group*8+j+1).padStart(2,'0'));
  const tid=ins('INSERT INTO users(school_id,role,login,name,password_hash) VALUES(?,?,?,?,?)',school,'teacher',login,name,teacherHash);
  teachers.push({id:tid,group,subject:j,login});
  for(let k=0;k<days.length;k++){let st=(k+tid)%43===0?'leave':(k+tid)%37===0?'absent':(k+tid)%22===0?'late':'present';run('INSERT INTO staff_attendance VALUES(?,?,?,?)',tid,days[k],st,principal)}
 }
 for(let g=1;g<=12;g++){
  const group=Math.floor((g-1)/3),offset=(g-1)%3;const ts=teachers.filter(t=>t.group===group);const ct=ts[offset].id;
  const c=ins('INSERT INTO classes(school_id,grade,section,class_teacher_id) VALUES(?,?,?,?)',school,g,'A',ct);classIds.push(c);
  const count=g<=8?8:6;for(let j=0;j<count;j++){run('INSERT INTO class_subjects VALUES(?,?)',c,subjectIds[j]);run('INSERT INTO teacher_scope VALUES(?,?,?)',ts[j].id,c,subjectIds[j])}
  const ids=[];for(let i=1;i<=80;i++){
   const login=g===8&&i===1?'DEMO-1':('DEMO-G'+String(g).padStart(2,'0')+'-'+String(i).padStart(3,'0'));
   const uid=ins('INSERT INTO users(school_id,role,login,name,password_hash) VALUES(?,?,?,?,?)',school,'student',login,'Demo Student '+String(g).padStart(2,'0')+'-'+String(i).padStart(3,'0'),studentHash);
   run('INSERT INTO students(user_id,school_id,class_id,roll,guardian) VALUES(?,?,?,?,?)',uid,school,c,String(i).padStart(2,'0'),'');ids.push(uid);studentIds.push(uid);
  }
  for(let k=0;k<days.length;k++){
   let rid=ins('INSERT INTO registers(school_id,class_id,day,creator_id) VALUES(?,?,?,?)',school,c,days[k],ct);
   for(let i=0;i<80;i++){const v=(g*13+i*7+k*3)%100;const st=v<6?'absent':v<10?'late':'present';run('INSERT INTO attendance(register_id,student_id,status,version,updated_by,updated_at) VALUES(?,?,?,?,?,?)',rid,ids[i],st,1,ct,days[k]+'T09:00:00.000Z')}
  }
  for(let j=0;j<count;j++){
   const sub=subjectIds[j],teacher=ts[j].id;
   for(let k=0;k<5;k++){
    const examDay=days[days.length-1-(4-k)*28];
    const e=ins('INSERT INTO exams(school_id,class_id,subject_id,author_id,name,max_marks,day,status,version) VALUES(?,?,?,?,?,?,?,?,?)',school,c,sub,teacher,'Assessment '+(k+1),100,examDay,'published',1);examIds.push(e);
    for(let i=0;i<80;i++){const absent=(g*5+i*3+j*7+k*11)%83===0;const v=45+((g*11+i*7+j*13+k*17)%56);run('INSERT INTO marks(exam_id,student_id,value,status) VALUES(?,?,?,?)',e,ids[i],absent?null:v,absent?'absent':'entered')}
   }
   for(let k=0;k<6;k++){
    const due=date(-42+k*8);let a=ins('INSERT INTO assignments(school_id,class_id,subject_id,author_id,title,instructions,due,status) VALUES(?,?,?,?,?,?,?,?)',school,c,sub,teacher,subjects[j]+' assignment '+(k+1),'Synthetic practice work for the full-school load demonstration. Complete the assigned questions.',due,'published');allAssignments.push(a);
    for(let i=0;i<80;i++)if((i*7+j*3+k+g)%13>2){const checked=(i+j+k)%4!==0;run('INSERT INTO submissions(assignment_id,student_id,answer,status,feedback) VALUES(?,?,?,?,?)',a,ids[i],'Fictional submitted exercise.',checked?'checked':'submitted',checked?'Demo feedback: review your work.':'')}
   }
  }
  ins('INSERT INTO assignments(school_id,class_id,subject_id,author_id,title,instructions,due,status,questions) VALUES(?,?,?,?,?,?,?,?,?)',school,c,subjectIds[0],ts[0].id,'New revision practice','Demo practice; complete and submit your work.',date(3),'published',JSON.stringify([{question:'What is 2 + 2?',options:['3','4','5'],answer:1},{question:'What is half of 10?',options:['3','5','8'],answer:1}]));
  // Each group has a rotating subject schedule. No teacher overlaps another class in the same period.
  for(let weekday=1;weekday<=5;weekday++)for(let slot=0;slot<8;slot++){
   let j=(slot+offset)%8;if(j>=count)continue;let from=8*60+30+slot*45,to=from+40;const hm=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
   run('INSERT INTO timetable(school_id,class_id,subject_id,teacher_id,weekday,starts,ends,room) VALUES(?,?,?,?,?,?,?,?)',school,c,subjectIds[j],ts[j].id,weekday,hm(from),hm(to),'Room '+g);
  }
 }
 for(let i=0;i<8;i++){
  let n=ins('INSERT INTO notices(school_id,author_id,title,body,status,published_at) VALUES(?,?,?,?,?,?)',school,principal,['Annual calendar','School assembly','Library reminder','Exam schedule','Sports day','Revision week','Meeting notice','School holiday notice'][i],'Fictional school announcement '+(i+1)+'. This is demonstration data only.','published',date(-8+i)+'T08:00:00.000Z');
  for(let j=0;j<studentIds.length;j++)if((j+i)%3!==0)run('INSERT INTO notice_read(notice_id,user_id,version) VALUES(?,?,?)',n,studentIds[j],1);
 }
 run('INSERT INTO audit(school_id,actor_id,action,entity) VALUES(?,?,?,?)',school,principal,'synthetic_seed','school');
 db.exec('COMMIT');
 const stats={classes:get('SELECT COUNT(*) n FROM classes').n,students:get('SELECT COUNT(*) n FROM students').n,teachers:get("SELECT COUNT(*) n FROM users WHERE role='teacher'").n,accounts:get('SELECT COUNT(*) n FROM users').n,classSubjects:get('SELECT COUNT(*) n FROM class_subjects').n,attendance:get('SELECT COUNT(*) n FROM attendance').n,registers:get('SELECT COUNT(*) n FROM registers').n,staffAttendance:get('SELECT COUNT(*) n FROM staff_attendance').n,assignments:get('SELECT COUNT(*) n FROM assignments').n,submissions:get('SELECT COUNT(*) n FROM submissions').n,exams:get('SELECT COUNT(*) n FROM exams').n,marks:get('SELECT COUNT(*) n FROM marks').n,periods:get('SELECT COUNT(*) n FROM timetable').n,notices:get('SELECT COUNT(*) n FROM notices').n};
 if(stats.students!==960||stats.accounts!==993||stats.classSubjects!==88||stats.attendance!==172800)throw Error('Unexpected seed counts');
 if(get('PRAGMA integrity_check').integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)throw Error('Database integrity failure');
 db.close();renameSync(temp,target);try{chmodSync(target,0o600)}catch{};console.log(JSON.stringify(stats,null,2));console.log('Created separate fictional full-school demo. Existing school/demo databases untouched.');
}catch(e){try{db.close()}catch{};try{rmSync(temp,{force:true})}catch{};throw e}

