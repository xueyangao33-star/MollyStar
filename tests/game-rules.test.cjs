const {test}=require('node:test');
const assert=require('node:assert/strict');
const {nextStage,selectBatch,rewardAt}=require('../game-rules.js');
test('three stages keep the group then restart the next group at learning',()=>{
 assert.deepEqual(nextStage('learn'),{mode:'match',reuse:true,label:'下一关：给朋友发名牌'});
 assert.equal(nextStage('match').mode,'ride');assert.equal(nextStage('match').reuse,true);
 assert.equal(nextStage('ride').mode,'learn');assert.equal(nextStage('ride').reuse,false);
});
test('next group excludes previous words when enough alternatives exist',()=>{
 const words=Array.from({length:24},(_,i)=>({id:String(i)}));
 const previous=words.slice(0,6).map(w=>w.id);
 const progress=Object.fromEntries(words.slice(6).map(w=>[w.id,{seen:10}]));
 const next=selectBatch(words,previous,progress,6);
 assert.equal(next.length,6);assert.ok(next.every(w=>!previous.includes(w.id)));
});
test('small themes reuse only the words needed and never duplicate a word',()=>{
 const words=Array.from({length:8},(_,i)=>({id:String(i)}));
 const previous=words.slice(0,6).map(w=>w.id);
 const next=selectBatch(words,previous,{},6);
 assert.equal(new Set(next.map(w=>w.id)).size,6);
 assert.ok(next.some(w=>w.id==='6')&&next.some(w=>w.id==='7'));
});
test('all ten requested rewards cycle in order over multiple rounds',()=>{
 const expected=['礼物盒','小精灵','蝴蝶','小裙子','正正萌可','礼花棒','小花','甜甜圈','气球','星星'];
 for(let i=0;i<31;i++)assert.equal(rewardAt(i).name,expected[i%10]);
});
test('a saved reward cannot change the reward schedule',()=>{
 const reward=rewardAt(0);reward.name='changed';assert.equal(rewardAt(10).name,'礼物盒');
});
