import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { readdir, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
const files=(await readdir(new URL('.',import.meta.url))).filter(n=>/^t\d+\.mjs$/.test(n)||['improvements.mjs','reports.mjs','share.mjs','pitra.mjs','compare.mjs','festivals.mjs'].includes(n));
let failures=0;
for(const file of files){
 const output=new URL('.check.mjs',import.meta.url);
 await build({entryPoints:[fileURLToPath(new URL(file,import.meta.url))],outfile:fileURLToPath(output),bundle:true,platform:'node',format:'esm',logLevel:'silent'});
 const result=spawnSync(process.execPath,[fileURLToPath(output)],{encoding:'utf8'});
 console.log(`${result.status===0?'PASS':'FAIL'} ${file}`);
 if(result.status!==0){failures++;console.error(result.stderr,result.stdout);}
 await rm(output,{force:true});
}
process.exitCode=failures?1:0;
