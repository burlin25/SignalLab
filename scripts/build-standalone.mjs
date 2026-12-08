import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
export function standalone(){
 const read=path=>readFileSync(resolve(root,path),'utf8');
 const code=['stats.mjs','experiment.mjs','app.mjs'].map(name=>read('dist/'+name).replace(/^import .*;\n/gm,'').replace(/^export /gm,'')).join('\n');
 return read('dist/index.html').replace('<link rel="stylesheet" href="./style.css">',()=>'<style>\n'+read('dist/style.css')+'</style>').replace('<script type="module" src="./app.mjs?v=1"></script>',()=>'<script type="module">\n'+code.replaceAll('</script','<\\/script')+'\n</script>');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))writeFileSync(resolve(root,'SignalLab.html'),standalone());
