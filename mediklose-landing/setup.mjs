// Run from the folder containing your Next.js package.json.
// Uses only built-in Node modules. No network calls, installs or account access.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kit = path.dirname(fileURLToPath(import.meta.url));
const root = process.cwd();
const fromRoot = (...parts) => path.join(root, ...parts);
const exists = f => fs.existsSync(f);
const read = f => fs.readFileSync(f,'utf8');
const action = process.argv[2] || 'preview';

function requireSafe(ok, message) {
  if (!ok) throw new Error(message);
}
function checkPath(p) {
  // Never follow an existing symlink when updating the project.
  for (let current = p; current !== root; current = path.dirname(current)) {
    requireSafe(current.startsWith(root+path.sep), 'Invalid project location.');
    const info = fs.lstatSync(current, { throwIfNoEntry: false });
    requireSafe(!info?.isSymbolicLink(), 'This path is a symbolic link. Leaving it alone: '+current);
  }
}
function unchanged(file, text) {
  return exists(file) && fs.lstatSync(file).isFile() && read(file).replaceAll('\r\n','\n') === text.replaceAll('\r\n','\n');
}
function assetList(dir, prefix='') {
  return fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(entry=>{
    const rel = path.join(prefix,entry.name);
    requireSafe(!entry.isSymbolicLink(), 'Unexpected link in assets.');
    return entry.isDirectory() ? assetList(path.join(dir,entry.name),rel) : [rel];
  });
}
function main() {
  requireSafe(['preview','use','undo'].includes(action),'Use preview, use, or undo.');
  const pkg = fromRoot('package.json');
  requireSafe(exists(pkg),'Open the terminal in your project folder, beside package.json.');
  const project = JSON.parse(read(pkg).replace(/^\uFEFF/, ''));
  requireSafe(project.dependencies?.next || project.devDependencies?.next,'This does not look like a Next.js project.');
  const app = fromRoot(exists(fromRoot('app')) ? 'app' : 'src/app');
  const previewFolder=path.join(app,'mediklose-preview');
  const preview=path.join(previewFolder,'route.ts');
  const page=path.join(app,'page.tsx');
  const backup=path.join(app,'page.tsx.mediklose-backup');
  const route=path.join(app,'route.ts');
  const target=fromRoot('public','mediklose-landing');
  const source=path.join(kit,'files');
  for(const p of [page,backup,route,preview,target]) checkPath(p);
  requireSafe(exists(app),'No app or src/app directory was found.');
  requireSafe(JSON.stringify(assetList(source).sort())===JSON.stringify(["assets/400Regular.woff","assets/700Bold.woff","assets/calendar.webp","assets/cells.webp","assets/cross.webp","assets/folder.webp","assets/Inter-OFL.txt","assets/mark.svg","assets/person0.webp","assets/person1.webp","assets/person2.webp","assets/person3.webp","assets/scope.webp","assets/ticket.webp","assets/visit.webp","helix.js","home.js","story.css","story.js","style.css"].map(p=>p.replaceAll('/',path.sep)).sort()), 'The landing asset list is incomplete or has been changed.');
  const html=read(path.join(kit,'landing.html')).replaceAll('\r\n','\n');
  requireSafe(!html.includes(String.fromCharCode(96)) && !html.includes('$'+'{'), 'Unexpected template syntax in landing.html.');
  const buildRoute = (isPreview) => {
    const content = isPreview ? html : html.replace('  <meta name="robots" content="noindex">\n','');
    return '// Mediklose public landing page. This document has its own navigation and CSS.\n'+
      'const html = '+String.fromCharCode(96)+content.trimEnd()+String.fromCharCode(96)+';\n\n'+
      'export function GET() {\n  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });\n}\n';
  };
  const demo=buildRoute(true), live=buildRoute(false);
  const hasAssets = () => {
    if(!exists(target) || !fs.statSync(target).isDirectory()) return false;
    const names=assetList(source), found=assetList(target);
    return JSON.stringify(names)===JSON.stringify(found) && names.every(name=>{
      const a=fs.readFileSync(path.join(source,name)), b=fs.readFileSync(path.join(target,name));
      return a.equals(b) || (/\.(css|js|txt|svg)$/.test(name) && a.toString().replaceAll('\r\n','\n')===b.toString().replaceAll('\r\n','\n'));
    });
  };
  const previewMatches=()=>unchanged(preview,demo) && fs.readdirSync(previewFolder).length===1;
  function clearPreview() {
    if (previewMatches()) {
      fs.unlinkSync(preview);
      fs.rmdirSync(previewFolder);
    }
  }
  const receipt=path.join(app,'.mediklose-landing-installed');
  checkPath(receipt);
  if(action==='undo') {
    requireSafe(unchanged(receipt,'Mediklose landing v2\n'),'No matching installation receipt found. No changes made.');
    if(exists(backup)) {
      requireSafe(!exists(page),'Both the backup and page.tsx exist. Neither was overwritten.');
      requireSafe(!exists(route)||unchanged(route,live),'Your landing route has changed. Save your edits before manual recovery.');
      if(exists(route)) fs.unlinkSync(route);
      fs.renameSync(backup,page);
      console.log('Restored your previous page.tsx.');
    } else {
      requireSafe(!unchanged(route,live),'Cannot find your previous page backup. Your installed route was kept.');
    }
    if(exists(previewFolder)&&!previewMatches()) {
      console.log('The test folder was changed. It and the assets were kept.');
      return;
    }
    clearPreview();
    // An installation receipt prevents removing an unrelated public folder.
    if(unchanged(receipt,'Mediklose landing v2\n')) {
      if(hasAssets()){
        for(const rel of assetList(source)) fs.unlinkSync(path.join(target,rel));
        fs.rmdirSync(path.join(target,'assets'));
        fs.rmdirSync(target);
      } else if(exists(target)) console.log('Your public assets changed. Kept them in place.');
      fs.unlinkSync(receipt);
    }
    console.log('Done. Restart your dev server.');
    return;
  }
  requireSafe(['tsx','jsx','js','ts'].some(ext=>exists(path.join(app,'login','page.'+ext))),
      'Could not verify app/login/page.tsx or src/app/login/page.tsx. Check your login route first.');
  if(unchanged(route,live)&&exists(backup)){
    console.log('The landing page is already active at /.');return;
  }
  requireSafe(exists(page)&&fs.statSync(page).isFile(),'Expected an existing app/page.tsx. No replacement was made.');
  requireSafe(!exists(backup)&& !['ts','js','tsx','jsx'].some(ext=>exists(path.join(app,'route.'+ext))),
    'A root route or an earlier backup exists. Nothing was overwritten.');
  if(action==='preview') {
    if(unchanged(receipt,'Mediklose landing v2\n') && previewMatches() && hasAssets()){
      console.log('Preview already installed. Open /mediklose-preview on your dev server.');return;
    }
    requireSafe(!exists(receipt)&&!exists(target)&&!exists(previewFolder),
       'A preview or asset folder already exists. Nothing was overwritten.');
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.cpSync(source,target,{recursive:true,force:false,errorOnExist:true});
    fs.mkdirSync(previewFolder);
    fs.writeFileSync(preview,demo,{flag:'wx'});
    fs.writeFileSync(receipt,'Mediklose landing v2\n',{flag:'wx'});
    console.log('Preview ready at /mediklose-preview. Run npm run dev. Your existing page.tsx is unchanged.');
    return;
  }
  requireSafe(unchanged(receipt,'Mediklose landing v2\n') && previewMatches() && hasAssets(),
    'Please install the preview first. If you changed its files, they were left untouched.');
  fs.renameSync(page,backup);
  try {
    fs.writeFileSync(route,live,{flag:'wx'});
  } catch (error) {
    if(!exists(page))fs.renameSync(backup,page);
    throw error;
  }
  clearPreview();
  console.log('The landing page is ready at /. Your old page is saved as '+backup);
  console.log('Restart with npm run dev. To restore the old page, run node mediklose-landing/setup.mjs undo.');
}
try { main(); } catch(error) {
  console.error('Stopped. '+error.message);
  process.exitCode=1;
}
