import {readFile,writeFile,realpath,readdir} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const root=await realpath(new URL('..',import.meta.url));
const catalog=JSON.parse(await readFile(resolve(root,'catalog.json'),'utf8'));
if(catalog.schemaVersion!==1 || !Array.isArray(catalog.hooks))throw new Error('Unsupported catalog.');
const slugs=new Set(),ids=new Set();
const packageKeys=['schemaVersion','minimumBrowserVersion','testUrl','name','description','license','applicability','sites','path','lifecycle','actions'];
for(const item of catalog.hooks){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)||slugs.has(item.slug))throw new Error('Invalid or duplicate slug.');
  slugs.add(item.slug);
  if(item.path!==`hooks/${item.slug}/manifest.json`)throw new Error('Invalid manifest path.');
  const path=await realpath(resolve(root,item.path));
  if(!path.startsWith(root+sep))throw new Error('Package escapes repository.');
  const bytes=await readFile(path),manifest=JSON.parse(bytes),pkg=manifest.hook;
  if(manifest.manifestVersion!==1 || Object.keys(manifest).some(key=>!['manifestVersion','version','marketplaceId','author','screenshots','hook'].includes(key)))throw new Error('Unsupported manifest.');
  if(manifest.marketplaceId){if(ids.has(manifest.marketplaceId))throw new Error('Duplicate marketplace ID.');ids.add(manifest.marketplaceId);}
  if(!Number.isSafeInteger(manifest.version)||manifest.version<1||!manifest.author?.name?.trim()||!/^[a-z][a-z0-9_]{2,29}$/.test(manifest.author.username))throw new Error('Invalid version or author.');
  if(manifest.author.url){const url=new URL(manifest.author.url);if(url.protocol!=='https:'||url.username||url.password)throw new Error('Invalid author website.');}
  if(manifest.screenshots && (!Array.isArray(manifest.screenshots)||manifest.screenshots.length>3||manifest.screenshots.some(file=>!/^screenshots\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/.test(file))))throw new Error('Invalid screenshots.');
  if(Object.keys(pkg).some(key=>!packageKeys.includes(key)))throw new Error(`Unknown package settings in ${item.slug}.`);
  if(![1,2].includes(pkg.schemaVersion)||!/^\d+\.\d+\.\d+$/.test(pkg.minimumBrowserVersion)||!pkg.name?.trim()||!pkg.description?.trim())throw new Error(`Invalid package in ${item.slug}.`);
  if(!['MIT','Apache-2.0','BSD-3-Clause','GPL-3.0-only'].includes(pkg.license))throw new Error('Unsupported license.');
  for(const phase of ['before','after','css'])if(typeof pkg.lifecycle?.[phase]!=='string'||pkg.lifecycle[phase].length>20000)throw new Error(`Invalid ${phase} source.`);
  for(const phase of ['before','after','workspace'])if(pkg.lifecycle[phase])new vm.Script(`(async()=>{${pkg.lifecycle[phase]}\n})`,{filename:`${item.slug}/${phase}`});
  for(const action of pkg.actions||[])new vm.Script(`(async()=>{${action.source}\n})`,{filename:`${item.slug}/${action.id}`});
  const hash=createHash('sha256').update(bytes).digest('hex');
  if(process.argv.includes('--update'))item.sha256=hash;
  else if(item.sha256!==hash)throw new Error(`Checksum mismatch for ${item.slug}. Run npm run catalog after editing.`);
  // Previously published source is immutable. New changes require a new version.
  const history=resolve(root,'hooks',item.slug,'versions');
  for(const file of await readdir(history).catch(error=>{if(error.code==='ENOENT')return [];throw error;}))JSON.parse(await readFile(resolve(history,file),'utf8'));
  console.log(`PASS ${item.slug} v${manifest.version} by @${manifest.author.username}`);
}
if(process.argv.includes('--update'))await writeFile(resolve(root,'catalog.json'),JSON.stringify(catalog,null,2)+'\n');
console.log(`Validated ${catalog.hooks.length} hooks. Source was compiled, never executed.`);
