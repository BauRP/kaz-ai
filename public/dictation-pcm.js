// Local-only PCM capture for inline dictation. No network, output audio or model.
// MediaRecorder remains the complete fallback if frame coverage is not exact.
// Typed PCM stores are valid only on a little-endian host.
const PCM_NATIVE_LE=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
class KazDictationPcm extends AudioWorkletProcessor {
  constructor(){
    super();
    this.startFrame=null;this.stopFrame=null;this.nextFrame=null;this.count=0;this.closed=false;
    this.previewIndex=0;this.previewEnabled=false;this.previewCheckedFrames=0;this.previewHasSignal=false;
    this.bytes=new Uint8Array(44+960000*2);this.view=new DataView(this.bytes.buffer);
    this.pcm=PCM_NATIVE_LE?new Int16Array(this.bytes.buffer,44):null;
    // The node is connected only after microphone permission. Retain at most
    // 128 ms locally to cover message-port scheduling, never prepend audio.
    this.pending=new Float32Array(2048);this.pendingStart=null;this.pendingEnd=null;
    this.port.onmessage=({data})=>{
      if(this.closed)return;
      if(data?.type==="start"&&this.startFrame===null&&Number.isSafeInteger(data.frame)&&data.frame>=0){
        this.startFrame=this.nextFrame=data.frame;
        this.previewEnabled=data.preview===true;
        const end=this.pendingEnd;
        if(end!==null&&data.frame<end){
          if(data.frame<this.pendingStart){this.fail();return}
          const first=data.frame%this.pending.length,length=end-data.frame;
          const head=Math.min(length,this.pending.length-first);
          if(!this.appendRange(this.pending,first,first+head)||!this.appendRange(this.pending,0,length-head)){this.fail();return}
          this.nextFrame=end;
        }
        this.pending=null;this.pendingStart=this.pendingEnd=null;
      }else if(data?.type==="stop"&&this.startFrame!==null&&this.stopFrame===null&&Number.isSafeInteger(data.frame)&&data.frame>this.startFrame&&data.frame-this.startFrame<=960000){
        this.stopFrame=data.frame;if(this.nextFrame>=this.stopFrame)this.finish();
      }else this.fail();
    };
  }
  fail(){if(!this.closed){this.closed=true;this.bytes=null;this.view=null;this.pcm=null;this.pending=null;this.port.postMessage({type:"fallback"})}}
  // The real-time path writes a whole render quantum with one capacity
  // check and one count update; the exact signed PCM conversion is unchanged.
  appendRange(samples,start,end){
    const length=end-start;
    if(length<0||start<0||end>samples.length||this.count+length>960000)return false;
    // Store directly into a typed PCM view when byte order permits; use
    // the canonical DataView conversion on all other hosts.
    const pcm=this.pcm;
    if(pcm){
      let offset=this.count;
      for(let i=start;i<end;i++,offset++){
        const sample=samples[i];if(!Number.isFinite(sample))return false;
        const s=Math.max(-1,Math.min(1,sample));
        pcm[offset]=s<0?s*32768:s*32767;
      }
    }else{
      const view=this.view;let offset=44+2*this.count;
      for(let i=start;i<end;i++,offset+=2){
        const sample=samples[i];if(!Number.isFinite(sample))return false;
        const s=Math.max(-1,Math.min(1,sample));
        view.setInt16(offset,s<0?s*32768:s*32767,true);
      }
    }
    this.count+=length;return true;
  }
  bufferPending(samples){
    // A gap or invalid sample invalidates the older range, not the recording
    // fallback. Only a contiguous, finite range can satisfy a late start.
    for(let i=0;i<samples.length;i++)if(!Number.isFinite(samples[i])){this.pendingStart=this.pendingEnd=null;return}
    if(this.pendingEnd!==currentFrame)this.pendingStart=currentFrame;
    const end=currentFrame+samples.length;
    const begin=Math.max(currentFrame,end-this.pending.length),length=end-begin;
    const first=begin%this.pending.length,head=Math.min(length,this.pending.length-first),offset=begin-currentFrame;
    this.pending.set(samples.subarray(offset,offset+head),first);
    if(head<length)this.pending.set(samples.subarray(offset+head),0);
    this.pendingEnd=end;this.pendingStart=Math.max(this.pendingStart,end-this.pending.length);
  }
  // Produce an independent, canonical WAV of exactly the captured prefix.
  wav(n,final=false){
    if(!Number.isInteger(n)||n<=0||n>this.count||n>960000)return null;
    const length=44+n*2;
    let bytes;
    // Only the final result may consume the recording buffer. Previews
    // always copy, and no unused tail is ever included in a sent WAV.
    if(final&&length===this.bytes.length)bytes=this.bytes;
    else if(final&&typeof this.bytes.buffer.transferToFixedLength==="function"){
      try{bytes=new Uint8Array(this.bytes.buffer.transferToFixedLength(length))}catch{}
    }
    if(!bytes)bytes=this.bytes.slice(0,length);
    const v=new DataView(bytes.buffer);
    const label=(offset,value)=>{for(let i=0;i<value.length;i++)bytes[offset+i]=value.charCodeAt(i)};
    label(0,"RIFF");v.setUint32(4,bytes.length-8,true);label(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);
    v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,"data");v.setUint32(40,n*2,true);
    return bytes.buffer;
  }
  emitPreview(){
    if(!this.previewEnabled||this.stopFrame!==null)return;
    // Three cumulative prefixes maximum: 4 + 12 + 24 seconds. The
    // full final recording is independent, never stitched from previews.
    const thresholds=[64000,192000,384000];
    while(this.previewIndex<thresholds.length&&this.count>=thresholds[this.previewIndex]){
      const frames=thresholds[this.previewIndex++];
      // Suppress only exact digital silence in the encoded PCM, not quiet speech.
      // Scan each newly eligible range once, only in the gated path.
      if(!this.previewHasSignal){
        for(let i=this.previewCheckedFrames;i<frames;i++){
          if((this.pcm?this.pcm[i]:this.view.getInt16(44+i*2,true))!==0){this.previewHasSignal=true;break}
        }
        this.previewCheckedFrames=frames;
      }
      if(!this.previewHasSignal)continue;
      const raw=this.wav(frames);
      this.port.postMessage({type:"preview",frames,raw},[raw]);
    }
  }
  finish(){
    if(this.closed)return;
    const raw=this.wav(this.stopFrame-this.startFrame,true);
    if(!raw){this.fail();return}
    this.closed=true;this.bytes=null;this.view=null;this.pcm=null;this.port.postMessage({type:"wav",raw},[raw]);
  }
  process(inputs){
    if(this.closed)return false;
    const samples=inputs[0]?.[0];
    if(!samples?.length)return true;
    if(this.startFrame===null){this.bufferPending(samples);return true}
    const end=currentFrame+samples.length;
    if(end<=this.nextFrame)return true;
    if(currentFrame>this.nextFrame){this.fail();return false}
    const until=this.stopFrame===null?end:Math.min(end,this.stopFrame);
    if(!this.appendRange(samples,this.nextFrame-currentFrame,until-currentFrame)){this.fail();return false}
    this.nextFrame=until;
    this.emitPreview();
    if(this.stopFrame!==null&&this.nextFrame>=this.stopFrame){this.finish();return false}
    return true;
  }
}
registerProcessor("kaz-dictation-pcm",KazDictationPcm);
