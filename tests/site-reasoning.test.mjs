import test from 'node:test';
import assert from 'node:assert/strict';
import {SITE,verifySite} from '../scripts/verify-site-reasoning.mjs';
import {median,mean} from '../scripts/verify-cloudflare-reasoning.mjs';

test('median is numerically correct with one, two or three observations',()=>{
  assert.equal(median([6747,5008]),5877.5);
  assert.equal(median([26741,20861]),23801);
  assert.equal(median([30503,28623]),29563);
  assert.equal(median([5,1,3]),3);
  assert.equal(mean([30503,28623]),29563);
  assert.throws(()=>median([]),/Median/);
});
test('real-site harness checks all three levels and never stores user responses',async()=>{
  const levels=[],logs=[];
  const fake=async(url,opts)=>{
    assert.equal(url,SITE+'/api/chat');
    assert.equal(opts.headers.Accept,'text/event-stream');
    const parsed=JSON.parse(opts.body);
    const effort=parsed.effort;
    levels.push(effort);
    return new Response(': connected\n\ndata: {"response":"SECRET_AI_ANSWER"}\n\nevent: done\ndata: {}\n\n',{
      headers:{'x-kaz-ai-reasoning-effort':effort,'x-kaz-ai-request-id':'abcdef123456'},
      status:200
    });
  };
  const {report,samples}=await verifySite({fetchFn:fake,write:x=>logs.push(x)});
  assert.deepEqual(levels,['low','medium','high']);
  assert.equal(samples.length,3);
  assert.ok(samples.every(x=>x.effortHeaderMatches&&x.completed&&x.requestIdPresent));
  assert.doesNotMatch(report+logs.join(''),/SECRET_AI_ANSWER|Назови количество|Authorization/);
});
test('real-site harness does not falsely claim success if streaming error occurs',async()=>{
  const fake=async(_url,opts)=>new Response(
    'event: error\ndata: {"code":"AI_UNAVAILABLE","message":"PRIVATE_FAILURE"}\n\n',{
      headers:{'x-kaz-ai-reasoning-effort':JSON.parse(opts.body).effort,'x-kaz-ai-request-id':'abcdef123456'},
      status:200
    });
  const {report,samples}=await verifySite({fetchFn:fake,write:()=>{}});
  assert.ok(samples.every(x=>!x.completed));
  assert.match(report,/NOT CONFIRMED/);
  assert.doesNotMatch(report,/PRIVATE_FAILURE/);
});
test('real-site harness rejects arbitrary destinations before any request',async()=>{
  let called=false;
  await assert.rejects(()=>verifySite({url:'https://wrong.example',fetchFn:async()=>{called=true}}),/Unexpected site/);
  assert.equal(called,false);
});


test('site diagnostic recognizes complete CRLF streams but refuses preview-only, malformed or post-terminal data',async()=>{
  const good='event: final\r\ndata: {"text":"A complete answer discussing AI_OUTPUT_INCOMPLETE as a term"}\r\n\r\nevent: done\r\ndata: {}\r\n\r\n';
  const preview='event: preview\ndata: {"text":"Draft"}\n\n';
  const done='event: done\ndata: {}\n\n';
  const text='data: {"response":"Visible"}\n\n';
  const cases=[[good,true],[preview+done,false],[text+done+'data: {"response":"extra"}\n\n',false],[text+done+'event: error',false],[text+'event: done\ndata: INVALID\n\n',false],[text+'event: error\ndata: {"code":"AI_OUTPUT_INCOMPLETE"}\n\n'+done,false],[text+'event: done\ndata: {}',false]];
  for(const [body,expected] of cases){
    const {samples}=await verifySite({write:()=>{},fetchFn:async(_url,opts)=>new Response(body,{status:200,headers:{'x-kaz-ai-reasoning-effort':JSON.parse(opts.body).effort,'x-kaz-ai-request-id':'abcdef123456'}})});
    assert.ok(samples.every(s=>s.completed===expected),body);
  }
});

test('dictation benchmark measures word and character errors without losing Kazakh letters',async()=>{
  const {scoreDictation}=await import('../scripts/verify-site-dictation.mjs');
  assert.deepEqual(scoreDictation('Сәлем, Әлем!','сәлем әлем'),{wordErrors:0,referenceWords:2,characterErrors:0,referenceCharacters:9});
  assert.deepEqual(scoreDictation('Қазақ тілі','Казак тили'),{wordErrors:2,referenceWords:2,characterErrors:4,referenceCharacters:9});
  assert.equal(scoreDictation('one two','one').wordErrors,1);
  assert.equal(scoreDictation('one','').wordErrors,1);
  assert.throws(()=>scoreDictation('','one'));
});
test('dictation benchmark requires approval, validates all samples, uses one auto-language request per sample and hides text',async()=>{
  const {verifyDictation}=await import('../scripts/verify-site-dictation.mjs');
  const wav=Buffer.alloc(46);wav.write('RIFF',0);wav.writeUInt32LE(38,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(2,40);
  const samples=['kk','ru','en'].map(language=>({language,reference:'Private reference',bytes:wav,authorized:true}));
  let calls=0;
  const fetchFn=async(url,opts)=>{
    calls++;assert.equal(url,'https://kaz-ai.tengrize.workers.dev/api/media');assert.equal(opts.redirect,'error');
    assert.deepEqual(opts.headers,{origin:'https://kaz-ai.tengrize.workers.dev','content-type':'audio/wav',accept:'application/json'});
    return new Response(JSON.stringify({kind:'audio',text:'Private reference'}),{headers:{'server-timing':'whisper;dur=12, worker;dur=15'}});
  };
  await assert.rejects(verifyDictation({samples,fetchFn}),/approval/);
  await assert.rejects(verifyDictation({samples:[...samples.slice(0,2),{...samples[2],authorized:false}],allowLive:true,fetchFn}),/permission/);
  await assert.rejects(verifyDictation({samples:[...samples.slice(0,2),{...samples[2],bytes:new Uint8Array(10)}],allowLive:true,fetchFn}),/WAV/);
  assert.equal(calls,0);
  const report=await verifyDictation({samples,allowLive:true,fetchFn});
  assert.equal(calls,3);assert.equal(report.complete,true);assert.ok(report.results.every(r=>r.metrics.wordErrors===0&&r.providerMs===12&&r.workerMs===15));
  assert.doesNotMatch(JSON.stringify(report),/Private reference/);
  calls=0;
  const stopped=await verifyDictation({samples,allowLive:true,fetchFn:async()=>{calls++;return new Response('',{status:429})}});
  assert.equal(calls,1);assert.equal(stopped.complete,false);
});

test('public FLEURS benchmark preparation downloads only three fixed test rows, rejects foreign assets and never calls inference',async()=>{
  const {prepareFleurs}=await import('../scripts/verify-site-dictation.mjs');
  const configs=['kk_kz','ru_ru','en_us'],references=['Қазақ тілі','Русский язык','English language'];
  const wav=Buffer.alloc(32044);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);wav.writeInt16LE(1,44);
  let calls=[];
  const fetchFn=async(url,opts)=>{
    calls.push(url);assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');
    const u=new URL(url);assert.equal(u.origin,'https://datasets-server.huggingface.co');
    if(u.pathname==='/rows'){
      const config=u.searchParams.get('config'),i=configs.indexOf(config);
      assert.equal(u.searchParams.get('dataset'),'google/fleurs');assert.equal(u.searchParams.get('split'),'test');assert.equal(u.searchParams.get('offset'),'0');assert.equal(u.searchParams.get('length'),'1');
      return Response.json({partial:false,rows:[{row_idx:0,truncated_cells:[],row:{raw_transcription:references[i],audio:[{src:u.origin+'/cached-assets/google/fleurs/--/revision/--/'+config+'/test/0/audio/audio.wav'}]}}]});
    }
    return new Response(wav);
  };
  const samples=await prepareFleurs({fetchFn,decode:x=>x});
  assert.equal(calls.length,6);assert.deepEqual(samples.map(s=>s.reference),references);
  assert.ok(samples.every(s=>s.audioMs===1000&&s.license==='CC BY 4.0'&&s.authorized===true));
  assert.ok(calls.every(x=>!x.includes('/api/media')));
  calls=[];
  await assert.rejects(prepareFleurs({fetchFn:async()=>{calls.push(1);return Response.json({rows:[{row_idx:0,row:{raw_transcription:'test',audio:[{src:'https://elsewhere.example/audio.wav'}]}}]})},decode:x=>x}),/origin/);
  assert.equal(calls.length,1);
  await assert.rejects(prepareFleurs({fetchFn,decode:()=>new Uint8Array(3)}),/WAV/);
});
