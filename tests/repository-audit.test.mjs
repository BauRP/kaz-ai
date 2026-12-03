import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {lstatSync,readFileSync,existsSync} from 'node:fs';
import {extname,dirname,resolve,relative,sep} from 'node:path';

const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
const files=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(Boolean).sort();
const textExtensions=new Set(['.js','.mjs','.cjs','.json','.jsonc','.md','.html','.css','.xml','.svg','.txt','.yml','.yaml']);
const textNames=new Set(['.gitignore','_headers']);
const pngSignature=Buffer.from([137,80,78,71,13,10,26,10]);
function verifyPng(bytes){
  assert.ok(bytes.length>=33&&bytes.subarray(0,8).equals(pngSignature),'Invalid PNG signature');
  let offset=8,hasData=false,ended=false;
  while(offset<bytes.length){
    assert.ok(offset+12<=bytes.length,'Truncated PNG chunk header');
    const size=bytes.readUInt32BE(offset),type=bytes.toString('ascii',offset+4,offset+8);
    const end=offset+12+size;
    assert.ok(end<=bytes.length,'Truncated PNG chunk '+type);
    let crc=0xffffffff;
    for(const byte of bytes.subarray(offset+4,end-4)){
      crc^=byte;
      for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    assert.equal((crc^0xffffffff)>>>0,bytes.readUInt32BE(end-4),'PNG CRC mismatch: '+type);
    if(offset===8){
      assert.equal(type,'IHDR','Missing PNG IHDR');
      assert.equal(size,13,'Invalid PNG IHDR size');
      assert.ok(bytes.readUInt32BE(offset+8)>0&&bytes.readUInt32BE(offset+12)>0,'Invalid PNG dimensions');
    }else assert.notEqual(type,'IHDR','Duplicate PNG IHDR');
    if(type==='IDAT')hasData=true;
    if(type==='IEND'){
      assert.equal(size,0,'Invalid PNG IEND');
      assert.equal(end,bytes.length,'Trailing bytes after PNG IEND');
      ended=true;
      break;
    }
    offset=end;
  }
  assert.ok(hasData&&ended,'Missing PNG IDAT or IEND');
}
function verifyFile(path){
  const absolute=resolve(root,path),stat=lstatSync(absolute);
  assert.ok(!relative(root,absolute).startsWith('..'+sep),'Path escapes repository');
  assert.ok(stat.isFile()&&!stat.isSymbolicLink(),'Expected a regular tracked file');
  const bytes=readFileSync(absolute),ext=extname(path).toLowerCase();
  assert.ok(bytes.length>0,'Empty tracked file');
  if(ext==='.png'){
    verifyPng(bytes);
    return;
  }
  if(ext==='.ico'){
    assert.ok(bytes.length>=22&&bytes.readUInt16LE(0)===0&&bytes.readUInt16LE(2)===1,'Invalid ICO header');
    const count=bytes.readUInt16LE(4);
    assert.ok(count>0&&6+16*count<=bytes.length,'Invalid ICO directory');
    for(let i=0;i<count;i++){
      const size=bytes.readUInt32LE(6+i*16+8),offset=bytes.readUInt32LE(6+i*16+12);
      assert.ok(size>0&&offset>=6+16*count&&offset+size<=bytes.length,'ICO entry outside file');
      const entry=bytes.subarray(offset,offset+size);
      if(entry.subarray(0,8).equals(pngSignature))verifyPng(entry);
    }
    return;
  }
  if(ext==='.webp'){
    assert.ok(bytes.length>=20&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP','Invalid WEBP header');
    assert.equal(bytes.readUInt32LE(4)+8,bytes.length,'Truncated or extended WEBP container');
    return;
  }
  assert.ok(textExtensions.has(ext)||textNames.has(path.split('/').at(-1)),'Unclassified tracked file type');
  const source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  assert.ok(!source.includes('\0'),'NUL in text file');
  if(ext==='.json'||ext==='.jsonc')JSON.parse(source); // Current .jsonc configuration is strict JSON.
  if(['.js','.mjs','.cjs'].includes(ext)){
    const result=spawnSync(process.execPath,['--check',absolute],{encoding:'utf8',cwd:root,timeout:15000});
    assert.equal(result.status,0,result.error?.message||result.stderr||'JavaScript syntax check failed');
  }
  if(ext==='.svg')assert.match(source,/<svg\b[\s\S]*<\/svg>\s*$/i,'Invalid SVG envelope');
  if(ext==='.xml')assert.match(source,/<[a-zA-Z][\s\S]*<\/[a-zA-Z][^>]*>\s*$/,'Invalid XML envelope');
  if(ext==='.html'){
    assert.match(source,/<html\b/i,'Missing HTML root');
    assert.match(source,/<\/html\s*>/i,'Missing closing HTML root');
    // The generated preview embeds JS containing HTML-like strings; its exact
    // source equivalence is checked by preview:check, not this reference scan.
    if(path.startsWith('public/')&&path!=='public/preview.html'){
      const markup=source.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,m=>m.slice(0,m.indexOf('>')+1));
      for(const match of markup.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)){
        const target=match[1].trim();
        if(!target||/^(?:#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(target))continue;
        const pathname=target.split(/[?#]/)[0];
        if(!pathname)continue;
        const resolved=pathname.startsWith('/')?resolve(root,'public','.'+pathname):resolve(dirname(absolute),pathname);
        const workerRoute=['/robots.txt','/sitemap.xml'].includes(pathname)&&existsSync(resolve(root,'seo',pathname.slice(1)));
        assert.ok(workerRoute||existsSync(resolved)&&lstatSync(resolved).isFile()||existsSync(resolve(resolved,'index.html')),'Missing local HTML reference: '+target);
      }
    }
  }
  // YAML, Markdown, CSS and headers receive readability/encoding checks here.
  // Their semantic contracts require the dedicated tests and code review.
}
test('repository audit reads and structurally checks every tracked file',()=>{
  assert.ok(files.length>0,'Empty Git inventory');
  assert.ok(files.includes('AGENTS2.md')&&files.includes('PROGRESS.md')&&files.includes('ARCHITECTURE.md')&&files.includes('.github/workflows/shell-check.yml'));
  const failures=[];
  for(const path of files){
    try{verifyFile(path);console.log('AUDIT OK '+path)}
    catch(error){failures.push(path+': '+error.message);console.log('AUDIT FAIL '+path)}
  }
  console.log('Repository audit: '+(files.length-failures.length)+'/'+files.length+' structural checks passed');
  assert.deepEqual(failures,[],'Tracked file audit failures');
});


test('historical progress snapshots retain unique directions and valid recorded arithmetic',()=>{
  const snapshots=files.filter(path=>/^progress\/.*\.json$/.test(path));
  assert.ok(snapshots.length>=52,'Historical progress snapshots must not disappear');
  const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-8;
  for(const path of snapshots){
    const archive=JSON.parse(readFileSync(resolve(root,path),'utf8'));
    const items=[...archive.items,...(archive.completed_items||[])];
    assert.ok(items.length>0,path);
    assert.equal(new Set(items.map(i=>i.id)).size,items.length,'Duplicate archived direction: '+path);
    for(const i of items){
      assert.ok(Number.isInteger(i.id)&&i.id>0&&typeof i.name==='string'&&i.name.trim()&&typeof i.group==='string'&&i.group.trim(),path);
      assert.ok(Number.isFinite(i.previous)&&Number.isFinite(i.now)&&i.previous>=0&&i.previous<=100&&i.now>=0&&i.now<=100,path+' direction '+i.id);
      assert.ok(near(i.delta,i.now-i.previous),path+' delta '+i.id);
    }
    assert.ok(near(archive.delta,archive.now-archive.previous),path+' overall delta');
  }
});

test('green progress assets describe their actual completed direction without executable markup',()=>{
  const progress=JSON.parse(readFileSync(resolve(root,'ACTIVE_PROGRESS.json'),'utf8'));
  const expected=new Map(progress.completed_items.map(i=>[i.id===25?'progress/completed-calculator-name.svg':'progress/completed-'+i.id+'-name.svg',i.name]));
  expected.set('progress/completed-calculator-100.svg','100%');
  expected.set('progress/completed-calculator-done.svg','Готово');
  for(const [path,label] of expected){
    assert.ok(files.includes(path),'Missing progress asset '+path);
    const svg=readFileSync(resolve(root,path),'utf8');
    assert.ok(svg.includes(label)&&svg.includes('aria-label=')&&svg.includes('role="img"')&&svg.includes('fill="#16a34a"'),path);
    assert.doesNotMatch(svg,/<script\b|onload=|href=/i,path);
  }
});


test('PNG audit rejects missing palette bytes and a changed checksum',()=>{
  const valid=readFileSync(resolve(root,'public/favicon.png'));
  verifyPng(valid);
  const palette=valid.indexOf('PLTE',33,'ascii');
  assert.ok(palette>=0,'Expected indexed favicon');
  const crcOffset=palette+4+valid.readUInt32BE(palette-4);
  const truncated=Buffer.concat([valid.subarray(0,crcOffset-12),valid.subarray(crcOffset)]);
  assert.throws(()=>verifyPng(truncated),/PNG CRC mismatch|Truncated PNG/);
  const damaged=Buffer.from(valid);damaged[palette+4]^=1;
  assert.throws(()=>verifyPng(damaged),/PNG CRC mismatch/);
});

function registryIssues(source,paths){
  const rows=[...source.matchAll(/^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|\s*(.*?)\s*\|$/gm)];
  const issues=[],seen=new Set();
  for(const [index,row] of rows.entries()){
    const [,ordinal,path,status]=row;
    if(Number(ordinal)!==index+1)issues.push('Invalid ordinal: '+path);
    if(seen.has(path))issues.push('Duplicate registry entry: '+path);
    if(!status.trim())issues.push('Missing audit status: '+path);
    seen.add(path);
  }
  for(const path of paths)if(!seen.has(path))issues.push('Unregistered tracked file: '+path);
  const tracked=new Set(paths);
  for(const path of seen)if(!tracked.has(path))issues.push('Stale registry entry: '+path);
  return issues;
}

test('audit registry exactly matches tracked files, with no duplicates or skipped ordinals',()=>{
  const registry=readFileSync(resolve(root,'REPOSITORY_AUDIT.md'),'utf8');
  assert.deepEqual(registryIssues(registry,files),[]);
  const sample='| 1 | '+String.fromCharCode(96)+'one.js'+String.fromCharCode(96)+' | Reviewed |\n| 2 | '+String.fromCharCode(96)+'two.js'+String.fromCharCode(96)+' | Pending |';
  assert.deepEqual(registryIssues(sample,['one.js','two.js']),[]);
  assert.ok(registryIssues(sample,['one.js','new.js']).some(x=>x==='Unregistered tracked file: new.js'));
  assert.ok(registryIssues(sample,['one.js']).some(x=>x==='Stale registry entry: two.js'));
  assert.ok(registryIssues(sample.replace('two.js','one.js'),['one.js','two.js']).some(x=>x.startsWith('Duplicate')));
  assert.ok(registryIssues(sample.replace('| 2 |','| 3 |'),['one.js','two.js']).some(x=>x.startsWith('Invalid ordinal')));
  assert.ok(registryIssues(sample.replace('Pending',''),['one.js','two.js']).some(x=>x.startsWith('Missing audit status')));
});
