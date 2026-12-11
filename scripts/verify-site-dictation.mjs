// Explicitly authorized diagnostic only. Not a CI or website runtime task.
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const SITE='https://kaz-ai.tengrize.workers.dev';
const LANGUAGES=['kk','ru','en'];
const MAX_BYTES=44+59*32000;
function normalize(text){
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}
function distance(a,b){
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=0;i<a.length;i++){
    const next=[i+1];
    for(let j=0;j<b.length;j++)next.push(Math.min(next[j]+1,row[j+1]+1,row[j]+Number(a[i]!==b[j])));
    row=next;
  }
  return row[b.length];
}
export function scoreDictation(expected,actual){
  if(typeof expected!=='string'||typeof actual!=='string'||expected.length>1000||actual.length>24000)throw Error('Invalid diagnostic text');
  const a=normalize(expected),b=normalize(actual);
  if(!a)throw Error('Empty reference');
  const aw=a.split(' '),bw=b?b.split(' '):[];
  // Keep edit distance bounded, even for pathological provider replies.
  if(b.length>4000)throw Error('Diagnostic reply too long');
  const ac=Array.from(a.replaceAll(' ','')),bc=Array.from(b.replaceAll(' ',''));
  return {wordErrors:distance(aw,bw),referenceWords:aw.length,characterErrors:distance(ac,bc),referenceCharacters:ac.length};
}
export function wavDurationMs(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.length<46||bytes.length>MAX_BYTES||bytes.length%2)throw Error('Invalid diagnostic WAV');
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const label=(offset,n)=>String.fromCharCode(...bytes.subarray(offset,offset+n));
  if(label(0,4)!=='RIFF'||v.getUint32(4,true)!==bytes.length-8||label(8,8)!=='WAVEfmt '||
    v.getUint32(16,true)!==16||v.getUint16(20,true)!==1||v.getUint16(22,true)!==1||
    v.getUint32(24,true)!==16000||v.getUint32(28,true)!==32000||v.getUint16(32,true)!==2||
    v.getUint16(34,true)!==16||label(36,4)!=='data'||v.getUint32(40,true)!==bytes.length-44)throw Error('Invalid diagnostic WAV');
  return (bytes.length-44)/32;
}
function timing(header){
  const out={providerMs:null,workerMs:null};
  if(typeof header!=='string'||header.length>1024)return out;
  const seen=new Set();
  for(const part of header.split(',')){
    const m=/^\s*(whisper|worker);dur=(\d+(?:\.\d+)?)\s*$/.exec(part);
    if(!m)continue;
    const key=m[1]==='whisper'?'providerMs':'workerMs',value=Number(m[2]);
    if(seen.has(key)){out[key]=null;continue}
    seen.add(key);
    if(Number.isFinite(value)&&value<=300000)out[key]=value;
  }
  return out;
}
export async function verifyDictation({samples,allowLive=false,fetchFn=fetch,clock=()=>performance.now(),signalFactory=()=>AbortSignal.timeout(120000)}={}){
  if(allowLive!==true)throw Error('Explicit live AI approval required');
  if(!Array.isArray(samples)||samples.length!==3||new Set(samples.map(s=>s?.language)).size!==3||!LANGUAGES.every(l=>samples.some(s=>s?.language===l)))throw Error('Exactly one sample per language required');
  // Validate every input BEFORE using any quota. Never emit file names or text.
  const prepared=LANGUAGES.map(language=>{
    const s=samples.find(x=>x.language===language);
    if(s.authorized!==true)throw Error('Diagnostic audio permission required');
    scoreDictation(s.reference,'');
    return {language,reference:s.reference,bytes:s.bytes,audioMs:wavDurationMs(s.bytes)};
  });
  const results=[];
  for(const s of prepared){
    const start=clock();
    let status=null,metrics=null,stages={providerMs:null,workerMs:null};
    try{
      const response=await fetchFn(SITE+'/api/media',{method:'POST',headers:{origin:SITE,'content-type':'audio/wav',accept:'application/json'},body:s.bytes,redirect:'error',cache:'no-store',signal:signalFactory()});
      status=response.status;
      if(response.ok){
        const result=await response.json();
        if(result?.kind==='audio'&&typeof result.text==='string'&&!result.text.includes('\0')){
          metrics=scoreDictation(s.reference,result.text);
          stages=timing(response.headers.get('server-timing'));
        }
      }
    }catch{/* Fixed diagnostic status only, no provider error or private text. */}
    const elapsedMs=Math.max(0,Math.round(clock()-start));
    results.push({language:s.language,audioMs:s.audioMs,status,elapsedMs,...stages,metrics});
    if(!metrics)break; // stop on failure; no retries or extra quota use
  }
  return {scope:'post-stop HTTP only; not live speech or browser latency',complete:results.length===3&&results.every(r=>r.metrics!==null),results};
}
// Public benchmark data only. No model call, microphone, or site upload.
const FLEURS_ORIGIN='https://datasets-server.huggingface.co';
const FLEURS_CONFIGS={kk:'kk_kz',ru:'ru_ru',en:'en_us'};
const FLEURS_LICENSE='CC BY 4.0';
const FLEURS_SOURCE='https://huggingface.co/datasets/google/fleurs';
async function boundedDownload(url,limit,fetchFn,signalFactory){
  const response=await fetchFn(url,{method:'GET',redirect:'error',cache:'no-store',signal:signalFactory()});
  if(!response.ok||!response.body)throw Error('Public benchmark download failed');
  const declared=Number(response.headers.get('content-length'));
  const reader=response.body.getReader();let ended=false,total=0;const chunks=[];
  try{
    if(declared>limit)throw Error('Benchmark response too large');
    for(;;){
      const {done,value}=await reader.read();
      if(done){ended=true;break}
      total+=value.byteLength;
      if(total>limit)throw Error('Benchmark response too large');
      chunks.push(value);
    }
    const bytes=new Uint8Array(total);let offset=0;
    for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
    return bytes;
  }finally{
    if(!ended)try{await reader.cancel()}catch{}
    reader.releaseLock();
  }
}
function decodeBenchmarkAudio(bytes){
  // Diagnostic-only FFmpeg: no network protocols, bounded output and execution.
  const r=spawnSync('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','pipe','-i','pipe:0','-map','0:a:0','-ac','1','-ar','16000','-f','s16le','pipe:1'],{
    input:bytes,maxBuffer:MAX_BYTES,timeout:20000,windowsHide:true
  });
  if(r.error||r.status!==0||!r.stdout?.length)throw Error('Benchmark audio conversion failed');
  const pcm=r.stdout;
  if(pcm.length%2||pcm.length+44>MAX_BYTES)throw Error('Invalid benchmark duration');
  const wav=new Uint8Array(pcm.length+44),v=new DataView(wav.buffer);
  for(const [offset,label] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let i=0;i<label.length;i++)wav[offset+i]=label.charCodeAt(i);
  v.setUint32(4,wav.length-8,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,pcm.length,true);
  wav.set(pcm,44);return wav;
}
export async function prepareFleurs({fetchFn=fetch,decode=decodeBenchmarkAudio,signalFactory=()=>AbortSignal.timeout(30000)}={}){
  const samples=[];
  for(const language of LANGUAGES){
    const config=FLEURS_CONFIGS[language],url=new URL('/rows',FLEURS_ORIGIN);
    for(const [key,value] of Object.entries({dataset:'google/fleurs',config,split:'test',offset:'0',length:'1'}))url.searchParams.set(key,value);
    const payload=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await boundedDownload(url.href,256*1024,fetchFn,signalFactory)));
    const entry=payload?.rows?.[0],row=entry?.row;
    if(payload.partial===true||payload.rows?.length!==1||entry.row_idx!==0||entry.truncated_cells?.length||!row)throw Error('Unexpected benchmark row');
    const reference=row.raw_transcription||row.transcription;
    scoreDictation(reference,'');
    const src=Array.isArray(row.audio)?row.audio[0]?.src:row.audio?.src;
    if(typeof src!=='string'||src.length>8192)throw Error('Missing benchmark audio');
    const audioURL=new URL(src);
    if(audioURL.origin!==FLEURS_ORIGIN||audioURL.username||audioURL.password||
       !audioURL.pathname.startsWith('/cached-assets/google/fleurs/')||!audioURL.pathname.includes('/'+config+'/test/0/'))throw Error('Unexpected benchmark asset origin');
    const bytes=await decode(await boundedDownload(audioURL.href,8*1024*1024,fetchFn,signalFactory));
    const audioMs=wavDurationMs(bytes);
    if(audioMs<1000)throw Error('Benchmark audio too short');
    let nonzero=false;for(let i=44;i<bytes.length;i++)if(bytes[i]!==0){nonzero=true;break}
    if(!nonzero)throw Error('Empty benchmark audio');
    samples.push({language,reference,bytes,authorized:true,source:FLEURS_SOURCE,license:FLEURS_LICENSE,config,split:'test',row:0,audioMs});
  }
  return samples;
}
async function saveFleurs(dir){
  const samples=await prepareFleurs();
  const output=resolve(dir);
  // Never overwrite existing files; download and validate all samples first.
  await mkdir(output);
  const manifest=[];
  for(const {bytes,audioMs,...sample} of samples){
    const wav=sample.language+'.wav';
    await writeFile(resolve(output,wav),bytes,{flag:'wx'});
    manifest.push({...sample,wav,conversion:'mono 16 kHz signed PCM16 WAV'});
  }
  await writeFile(resolve(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
  console.log('Prepared three public benchmark recordings. No recognition requests sent.');
}

async function main(args){
  if(args.length===2&&args[0]==='--prepare-fleurs'){await saveFleurs(args[1]);return}
  if(args.length!==2||args[0]!=='--allow-live-ai')throw Error('Explicit live AI approval required');
  const manifestPath=resolve(args[1]),manifest=JSON.parse(await readFile(manifestPath,'utf8'));
  if(!Array.isArray(manifest)||manifest.length!==3)throw Error('Invalid manifest');
  const samples=[];
  for(const s of manifest){
    if(s?.authorized!==true||typeof s.wav!=='string')throw Error('Diagnostic audio permission required');
    const path=resolve(dirname(manifestPath),s.wav),info=await stat(path);
    if(!info.isFile()||info.size<46||info.size>MAX_BYTES)throw Error('Invalid diagnostic WAV');
    samples.push({language:s.language,reference:s.reference,authorized:true,bytes:await readFile(path)});
  }
  const result=await verifyDictation({samples,allowLive:true});
  console.log(JSON.stringify(result,null,2));
  if(!result.complete)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{await main(process.argv.slice(2))}catch{console.error('Dictation diagnostic not completed; check benchmark download/FFmpeg or explicit live approval and three authorized WAV files.');process.exitCode=1}
}
