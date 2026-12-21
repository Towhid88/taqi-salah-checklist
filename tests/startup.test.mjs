import test from 'node:test';
import assert from 'node:assert/strict';
import {STORAGE_KEY} from '../js/config.js';

test('journal renders and remains usable when the cloud SDK cannot load',async ()=>{
  const elements=new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id,{
      textContent:'',innerHTML:'',value:'',style:{},
      classList:{add(){},remove(){}},
      addEventListener(type,handler){ this[type]=handler; }
    });
    return elements.get(id);
  }
  const saved={
    prayers:[{id:'p1',date:'2026-12-22',name:'Fajr',time:'05:10'}],
    tasks:[{id:'read',name:'Read',duration:'10 minutes'}],
    checks:{'2026-12-22':{read:true}}
  };
  const storage=new Map([[STORAGE_KEY,JSON.stringify(saved)]]);
  globalThis.localStorage={
    getItem:key=>storage.get(key)??null,
    setItem:(key,value)=>storage.set(key,value)
  };
  globalThis.document={
    getElementById:element,querySelectorAll:()=>[],querySelector:()=>element('section')
  };
  globalThis.location={protocol:'https:'};
  // Node cannot import the browser CDN modules used by cloud.js.
  await import('../app.js');
  await new Promise(resolve=>setTimeout(resolve,100));
  assert.match(element('prayerCards').innerHTML,/Fajr/);
  assert.match(element('taskList').innerHTML,/Read/);
  assert.match(element('flowerGrid').innerHTML,/Read/);
  assert.equal(element('googleAuthBtn').textContent,'Retry Google sign-in');
  element('dayPicker').onchange({target:{value:'2026-12-22'}});
  assert.equal(element('prayerCount').textContent,1);
  assert.equal(element('taskScore').textContent,'1/1');
  element('prayerCards').click({target:{closest:selector=>
    selector==='[data-prayer]'?{dataset:{prayer:'Fajr'}}:null
  }});
  assert.equal(JSON.parse(storage.get(STORAGE_KEY)).prayers.length,0);
  assert.equal(element('prayerCount').textContent,0);
});
