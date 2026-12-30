const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('src/MainActivity.java','utf8');
const match=source.match(/name\.matches\(("[^"]+")\)/);
assert.ok(match);
const allow=new RegExp('^(?:'+JSON.parse(match[1])+')$');
const html=fs.readFileSync('assets/index.html','utf8');
const files=['index.html',...Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g),m=>m[1])];
for(const file of files){
 assert.ok(allow.test(file),file);
 assert.ok(fs.statSync('assets/'+file).size>0,file);
}
assert.ok(!allow.test('../wallet.json'));
console.log('WebView route checks passed:',files.length);
