import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync('ACTIVE_PROGRESS.json','utf8'));
const prior=JSON.parse(readFileSync('progress/2026-11-16-before-visible-names-and-test-repair.json','utf8'));
const report=readFileSync('ACTIVE_PROGRESS.md','utf8');
const all=[...d.items,...d.completed_items],before=all.filter(i=>i.previous<100);
const newScopeIds=[17,18,19,20,21,27,28,29,30,31,32,33,34,35,36,37,38,39,46,51,52,53];
const expectedIds=[1,2,3,4,5,6,7,9,10,13,15,16,17,18,19,20,21,22,23,24,25,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54];
const mean=(xs,k)=>xs.length?xs.reduce((s,i)=>s+i[k],0)/xs.length:0;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10);
test('all 49 directions remain unique and completed items leave only the active queue',()=>{
  assert.deepEqual(all.map(i=>i.id).sort((a,b)=>a-b),expectedIds);
  assert.ok(d.items.every(i=>i.status==='in_progress'&&i.now<100));
  assert.ok(d.completed_items.every(i=>i.status==='completed'&&i.now===100));
  assert.deepEqual(d.completed_ids,d.completed_items.map(i=>i.id));
  for(const id of [1,3,5,7,25,45,49])assert.ok(d.completed_ids.includes(id));
  assert.equal(d.completed_count,d.completed_items.length);assert.equal(d.incomplete_count,d.items.length);
  assert.equal(d.total_count,expectedIds.length);assert.equal(d.completed_count+d.incomplete_count,expectedIds.length);
  assert.equal(d.previous_incomplete_count,before.length);
  assert.equal(d.groups.reduce((s,g)=>s+g.count,0),d.incomplete_count);
  assert.equal(all.find(i=>i.id===49).completion_evidence.scope,'model connection only');
});
test('individual and group scores retain archived work and reflect changing cohorts',()=>{
  for(const i of all){
    const old=prior.items.find(x=>x.id===i.id)||prior.completed_items.find(x=>x.id===i.id);
    if(![47,48,49,50,54,...newScopeIds].includes(i.id))assert.ok(old);
    assert.ok(i.previous>=(old?.now||0)&&i.previous<=100);
    assert.ok(i.now>=i.previous&&i.now<=100);close(i.delta,i.now-i.previous);
  }
  close(d.previous,mean(before,'previous'));close(d.now,mean(d.items,'now'));close(d.delta,d.now-d.previous);
  for(const g of d.groups){const b=before.filter(i=>i.group===g.name),n=d.items.filter(i=>i.group===g.name);assert.equal(g.previous_count,b.length);assert.equal(g.count,n.length);close(g.previous,mean(b,'previous'));close(g.now,mean(n,'now'));close(g.delta,g.now-g.previous)}
});
test('overall progress includes every completed direction at real before and after values',()=>{
  close(d.overall_previous,mean(all,'previous'));close(d.overall_now,mean(all,'now'));close(d.overall_delta,d.overall_now-d.overall_previous);
  assert.ok(d.overall_now>=d.overall_previous);
  if(d.items.length)assert.ok(d.now<d.overall_now);
});
test('human report lists all 49 and green names and percentages for each completed direction',()=>{
  assert.ok(report.includes(d.incomplete_count+(d.incomplete_count===1?' незавершённого':' незавершённых')));
  assert.ok(report.includes(d.overall_now.toFixed(2).replace('.',',')));
  assert.ok(report.includes(d.now.toFixed(2).replace('.',',')));
  assert.match(report,/Основной Cloudflare Worker опубликован/);
  assert.match(report,/ручное тестирование на чужих устройствах/i);
  const full=report.slice(report.indexOf(`## Все ${d.total_count} направлений:`),report.indexOf('## Прогресс по группам'));
  for(const i of all){const rows=full.split('\n').filter(l=>l.startsWith('| '+i.id+' |'));assert.equal(rows.length,1);if(i.status==='completed'){const path=i.id===25?'progress/completed-calculator-name.svg':'progress/completed-'+i.id+'-name.svg';assert.ok(rows[0].includes(path));assert.ok(rows[0].includes('completed-calculator-100.svg'));assert.ok(rows[0].includes('completed-calculator-done.svg'));assert.match(readFileSync(path,'utf8'),/fill="#16a34a"/)}else assert.ok(rows[0].includes('| '+i.name+' |'))}
});

function reportScoreIssues(markdown,progress){
  const fmt=value=>value.toFixed(2).replace('.',',');
  const delta=value=>(value>0?'🟩 +':value<0?'':'')+fmt(value)+' п.п.';
  const errors=[];
  const start=markdown.indexOf(`## Все ${progress.total_count} направлений:`);
  const end=markdown.indexOf('## Прогресс по группам',start);
  const groupsEnd=markdown.indexOf('## Завершено',end);
  if(start<0||end<0||groupsEnd<0)return ['Missing progress sections'];
  const directionRows=markdown.slice(start,end).split('\n');
  for(const item of progress.items){
    const expected='| '+item.id+' | '+item.name+' | '+fmt(item.previous)+'% | '+fmt(item.now)+'% | '+delta(item.delta)+' |';
    if(!directionRows.includes(expected))errors.push('Active direction mismatch: '+item.id);
  }
  const groupRows=markdown.slice(end,groupsEnd).split('\n');
  for(const group of progress.groups){
    const expected='| '+group.name+' | '+group.previous_count+' → '+group.count+' | '+fmt(group.previous)+'% | '+fmt(group.now)+'% | '+delta(group.delta)+' |';
    if(!groupRows.includes(expected))errors.push('Group mismatch: '+group.name);
  }
  const current=markdown.slice(0,start);
  if(!current.includes('**'+fmt(progress.overall_previous)+'% → '+fmt(progress.overall_now)+'%**'))errors.push('Overall summary mismatch');
  if(progress.items.length&&!current.includes('**'+fmt(progress.previous)+'% → '+fmt(progress.now)+'%**'))errors.push('Active summary mismatch');
  return errors;
}

test('active report rows and group arithmetic match the machine-readable source exactly',()=>{
  assert.deepEqual(reportScoreIssues(report,d),[]);
  if(d.items.length){
    const item=d.items[0];
    const row=report.split('\n').find(l=>l.startsWith('| '+item.id+' | '+item.name+' |'));
    assert.ok(row);
    assert.ok(reportScoreIssues(report.replace(row,row.replace(item.now.toFixed(2).replace('.',',')+'%','0,01%')),d).some(x=>x.startsWith('Active direction mismatch')));
  }
  const group=d.groups.find(g=>g.count>0)||d.groups[0];
  const row=report.split('\n').find(l=>l.startsWith('| '+group.name+' |'));
  assert.ok(row);
  assert.ok(reportScoreIssues(report.replace(row,row.replace(group.previous_count+' → '+group.count,'999 → 999')),d).some(x=>x.startsWith('Group mismatch')));
});


test('expanded scope includes all former catalog placeholders and three additional capabilities',()=>{
  assert.equal(newScopeIds.length,22);
  for(const id of newScopeIds)assert.equal(all.filter(i=>i.id===id).length,1);
  assert.equal(new Set(d.added_ids).size,d.added_ids.length);
  if(newScopeIds.every(id=>d.added_ids.includes(id))){
    assert.equal(d.previous_scope_overall,100);
    assert.equal(d.completed_count,26);
    for(const id of newScopeIds){const i=all.find(x=>x.id===id);assert.equal(i.previous,0);assert.equal(i.now,0);assert.equal(i.status,'in_progress');}
    close(d.overall_now,26*100/48);close(d.overall_delta,0);
  }
});


test('voice speed has a separate scope and only direction 54 is active while the owner pause applies',()=>{
  const base=all.find(i=>i.id===32),speed=all.find(i=>i.id===54);
  assert.equal(base.status,'completed');assert.equal(base.now,100);assert.ok(base.completion_evidence?.run_id);
  assert.equal(speed.name,'Голосовой ввод и оптимизация');
  assert.equal(speed.criteria.reduce((sum,c)=>sum+c.weight,0),100);
  assert.equal(speed.now,speed.criteria.filter(c=>c.done).reduce((sum,c)=>sum+c.weight,0));
  if(d.active_direction_id===54){assert.equal(speed.work_state,'active');assert.deepEqual(d.paused_ids,d.items.filter(i=>i.id!==54).map(i=>i.id));assert.ok(d.items.filter(i=>i.id!==54).every(i=>i.work_state==='paused'));}
  if(d.active_direction_id==="all"){assert.deepEqual(d.active_direction_ids,d.items.map(i=>i.id));assert.deepEqual(d.paused_ids,[]);assert.ok(d.items.every(i=>i.work_state==="active"));}
  if(d.active_direction_id===null){assert.deepEqual(d.paused_ids,d.items.map(i=>i.id));assert.ok(d.items.every(i=>i.work_state==='paused'));}
});
