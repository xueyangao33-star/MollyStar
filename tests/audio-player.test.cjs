const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function setup(){
 let element={attrs:{}, currentTime:0, setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return k==='src'?this.src:this.attrs[k]},load(){},pause(){this.pauses=(this.pauses||0)+1},play(){return Promise.resolve()}};
 const window={};vm.runInNewContext(fs.readFileSync('audio-player.js','utf8'),{window,document:{createElement:()=>element,body:{appendChild(){}}},setTimeout,clearTimeout});
 const states=[];return {element,states,player:new window.WordAudio((...args)=>states.push(args))};
}
test('plays included file directly without speechSynthesis',async()=>{const {element,player,states}=setup();player.play('fire engine');assert.equal(element.src,'audio-natural/fire-engine.mp3');await Promise.resolve();assert.equal(states.at(-1)[0],'playing');player.stop()});
test('late rejection from an interrupted word does not show an error',async()=>{const {element,player,states}=setup();let reject;element.play=()=>new Promise((_,r)=>reject=r);player.play('cat');player.stop();reject(new Error('interrupted'));await new Promise(r=>setImmediate(r));assert.equal(states.filter(s=>s[0]==='error').length,0)});
test('blocked playback provides retry instruction',async()=>{const {element,player,states}=setup();element.play=()=>Promise.reject(Object.assign(new Error(),{name:'NotAllowedError'}));player.play('dog');await new Promise(r=>setImmediate(r));assert.match(states.at(-1)[1],/再点一次/);player.stop()});
test('media and promise error report failure only once',async()=>{const {element,player,states}=setup();element.play=()=>Promise.reject(new Error('network'));player.play('dog');element.onerror();await new Promise(r=>setImmediate(r));assert.equal(states.filter(s=>s[0]==='error').length,1);player.stop()});
test('repeat tap stops old playback and rewinds',async()=>{const {element,player}=setup();player.play('dog');await Promise.resolve();element.currentTime=.3;player.play('dog');assert.equal(element.currentTime,0);await Promise.resolve();player.stop()});
