const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
process.chdir(path.join(__dirname,'..'));
const ctx={assert,console,l:JSON.parse(fs.readFileSync("Assets/Resources/Layout.json")),c:JSON.parse(fs.readFileSync('Assets/Resources/Catalog.json')),r:JSON.parse(fs.readFileSync('Assets/Resources/Rules.json'))}
vm.runInNewContext(fs.readFileSync('Offline/core.js','utf8')+'\n'+fs.readFileSync('Tools/scenarios.js','utf8'),ctx)
