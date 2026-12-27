import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const book=JSON.parse(readFileSync(new URL('../src/book.json',import.meta.url)));
test('complete edition structure',()=>{
 assert.equal(book.sections.length,45);
 assert.equal(book.sections.filter(s=>s.kind==='part').length,5);
 assert.equal(book.sections.filter(s=>s.id.startsWith('chapter-')).length,26);
 assert.equal(book.sections.flatMap(s=>s.blocks).filter(b=>b.kind==='callout').length,26);
 assert.equal(new Set(book.sections.map(s=>s.id)).size,45);
 assert.deepEqual(book.sections.filter(s=>s.id.startsWith('chapter-')).map(s=>s.id),Array.from({length:26},(_,i)=>'chapter-'+(i+1)));
 assert.ok(book.sections.find(s=>s.title.includes('Claim-Safe Language Guide')));
 assert.ok(book.sections.at(-1).title.includes("Reader's Blessing"));
});
test('all release originals match recorded hashes',()=>{
 for(const line of readFileSync(new URL('../release/SHA256SUMS',import.meta.url),'utf8').trim().split('\n')){
  const [expected,path]=line.split('  ');
  assert.equal(createHash('sha256').update(readFileSync(new URL('../'+path,import.meta.url))).digest('hex'),expected,path);
 }
});
test('static reader and source assets match',()=>{
 const html=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8');
 for(const m of html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g))assert.ok(existsSync(new URL('../docs/'+m[1],import.meta.url)),m[1]);
 for(const name of ['Reader_Tagged.pdf','Print_Interior_Tagged.pdf','Front_Cover_Art.webp','Back_Cover_Art.webp']){
  const p='edition/The_Synchronicity_Runtime_v1_0_'+name;
  assert.deepEqual(readFileSync(new URL('../docs/'+p,import.meta.url)),readFileSync(new URL('../public/'+p,import.meta.url)),p);
 }
});
