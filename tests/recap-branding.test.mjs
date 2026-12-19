import {test} from 'node:test';import assert from 'node:assert/strict';import {build} from 'esbuild';
const result=await build({entryPoints:['src/reading-recap-canvas.js'],bundle:true,format:'esm',write:false});
const {drawRecap,recapPalette}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
const recap={period:'month',label:'Dezembro',pages:100,duration:3600000,activeDays:3,completedCount:1,ranked:[],categories:[],authors:[],sessions:2};
test('PNG branding is opt-in, anonymous, and does not change export dimensions',async()=>{
 for(const format of ['feed','story'])for(const branding of [undefined,false,true]){
  const text=[];const context=new Proxy({measureText:v=>({width:String(v).length*10}),fillText:value=>text.push(String(value))},{get:(target,key)=>target[key]??(()=>{}),set:(target,key,value)=>(target[key]=value,true)});
  const canvas={getContext:()=>context,toBlob:callback=>callback(new Blob(['png'],{type:'image/png'}))};await drawRecap(canvas,recap,{format,palette:recapPalette('night','#60A5FA'),branding,covers:false,name:''});
  assert.equal(text.includes('ReadTrack'),branding===true);assert.equal(text.includes('d3m0l1d0r.github.io/Readtrack.github.io'),branding===true);assert.equal(canvas.width,1080);assert.equal(canvas.height,format==='story'?1920:1350);
 }
});
