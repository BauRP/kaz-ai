// Local-only PCM capture for inline dictation. No network, output audio or model.
// MediaRecorder remains the complete fallback if frame coverage is not exact.
class KazDictationPcm extends AudioWorkletProcessor {
  constructor(){
    super();
    this.startFrame=null;this.stopFrame=null;this.nextFrame=null;this.count=0;this.closed=false;
    this.bytes=new Uint8Array(44+960000*2);this.view=new DataView(this.bytes.buffer);
    this.port.onmessage=({data})=>{
      if(this.closed)return;
      if(data?.type==="start"&&this.startFrame===null&&Number.isSafeInteger(data.frame)&&data.frame>=0){
        this.startFrame=this.nextFrame=data.frame;
      }else if(data?.type==="stop"&&this.startFrame!==null&&this.stopFrame===null&&Number.isSafeInteger(data.frame)&&data.frame>this.startFrame&&data.frame-this.startFrame<=960000){
        this.stopFrame=data.frame;if(this.nextFrame>=this.stopFrame)this.finish();
      }else this.fail();
    };
  }
  fail(){if(!this.closed){this.closed=true;this.bytes=null;this.view=null;this.port.postMessage({type:"fallback"})}}
  finish(){
    if(this.closed)return;
    const n=this.stopFrame-this.startFrame;
    if(n<=0||n>this.count||n>960000){this.fail();return}
    const bytes=this.bytes.slice(0,44+n*2),v=new DataView(bytes.buffer);
    const label=(offset,value)=>{for(let i=0;i<value.length;i++)bytes[offset+i]=value.charCodeAt(i)};
    label(0,"RIFF");v.setUint32(4,bytes.length-8,true);label(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);
    v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,"data");v.setUint32(40,n*2,true);
    this.closed=true;this.bytes=null;this.view=null;this.port.postMessage({type:"wav",raw:bytes.buffer},[bytes.buffer]);
  }
  process(inputs){
    if(this.closed)return false;
    if(this.startFrame===null)return true;
    const samples=inputs[0]?.[0];
    if(!samples?.length)return true;
    const end=currentFrame+samples.length;
    if(end<=this.nextFrame)return true;
    if(currentFrame>this.nextFrame){this.fail();return false}
    const until=this.stopFrame===null?end:Math.min(end,this.stopFrame);
    for(let frame=this.nextFrame;frame<until;frame++){
      if(this.count>=960000){this.fail();return false}
      const sample=samples[frame-currentFrame];
      if(!Number.isFinite(sample)){this.fail();return false}
      const s=Math.max(-1,Math.min(1,sample));
      this.view.setInt16(44+2*this.count++,s<0?s*32768:s*32767,true);
    }
    this.nextFrame=until;
    if(this.stopFrame!==null&&this.nextFrame>=this.stopFrame){this.finish();return false}
    return true;
  }
}
registerProcessor("kaz-dictation-pcm",KazDictationPcm);
