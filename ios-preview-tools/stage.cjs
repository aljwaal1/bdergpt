'use strict';
const fs=require('node:fs');
const path=require('node:path');
const ROOT=path.dirname(__dirname);
const ENTRY="ios-web/index.html";
const PUBLIC=Object.freeze([
  "assets/audio/animals/README.txt",
  "assets/audio/animals/baa.mp3",
  "assets/audio/animals/bubbles.mp3",
  "assets/audio/animals/camel.mp3",
  "assets/audio/animals/cluck.mp3",
  "assets/audio/animals/dolphin.mp3",
  "assets/audio/animals/fox.mp3",
  "assets/audio/animals/giraffe.mp3",
  "assets/audio/animals/meow.mp3",
  "assets/audio/animals/monkey.mp3",
  "assets/audio/animals/moo.mp3",
  "assets/audio/animals/neigh.mp3",
  "assets/audio/animals/quack.mp3",
  "assets/audio/animals/roar.mp3",
  "assets/audio/animals/squeak.mp3",
  "assets/audio/animals/trumpet.mp3",
  "assets/audio/animals/turtle.mp3",
  "assets/audio/animals/woof.mp3",
  "assets/audio/human/SOURCES.md",
  "assets/audio/human/counting/02.mp3",
  "assets/audio/human/counting/03.mp3",
  "assets/audio/human/counting/04.mp3",
  "assets/audio/human/counting/05.mp3",
  "assets/audio/human/counting/06.mp3",
  "assets/audio/human/counting/07.mp3",
  "assets/audio/human/counting/08.mp3",
  "assets/audio/human/counting/09.mp3",
  "assets/audio/human/letters/alif.mp3",
  "assets/audio/human/letters/ayn.mp3",
  "assets/audio/human/letters/ba.mp3",
  "assets/audio/human/letters/dad.mp3",
  "assets/audio/human/letters/dal.mp3",
  "assets/audio/human/letters/dhal.mp3",
  "assets/audio/human/letters/fa.mp3",
  "assets/audio/human/letters/ghayn.mp3",
  "assets/audio/human/letters/ha.mp3",
  "assets/audio/human/letters/haa.mp3",
  "assets/audio/human/letters/jim.mp3",
  "assets/audio/human/letters/kaf.mp3",
  "assets/audio/human/letters/kha.mp3",
  "assets/audio/human/letters/lam.mp3",
  "assets/audio/human/letters/mim.mp3",
  "assets/audio/human/letters/nun.mp3",
  "assets/audio/human/letters/qaf.mp3",
  "assets/audio/human/letters/ra.mp3",
  "assets/audio/human/letters/sad.mp3",
  "assets/audio/human/letters/shin.mp3",
  "assets/audio/human/letters/sin.mp3",
  "assets/audio/human/letters/ta.mp3",
  "assets/audio/human/letters/tha.mp3",
  "assets/audio/human/letters/tta.mp3",
  "assets/audio/human/letters/waw.mp3",
  "assets/audio/human/letters/ya.mp3",
  "assets/audio/human/letters/zay.mp3",
  "assets/audio/human/letters/zza.mp3",
  "icons/icon-192.svg",
  "icons/icon-512.svg",
  "ios-web/app.js",
  "ios-web/explapp-base.v1.css",
  "ios-web/explapp-ios.v1.css",
  "ios-web/explapp-reminders.css",
  "ios-web/explapp-reminders.js",
  "ios-web/index.html",
  "ios-web/manifest.webmanifest",
  "ios-web/styles.css",
  "ios-web/sw.js"
]);

// Use an isolated origin: sibling paths on one origin still share browser storage.
function stage(output, source=ROOT) {
  if(!output) throw Error('Usage: node ios-preview-tools/stage.cjs <new-output-directory>');
  const root=fs.realpathSync(source);
  const absolute=path.resolve(output);
  const parent=fs.realpathSync(path.dirname(absolute));
  const target=path.join(parent,path.basename(absolute));
  const relative=path.relative(root,target);
  if(!relative || (!relative.startsWith('..'+path.sep) && relative!=='..' && !path.isAbsolute(relative)))
    throw Error('Output must be outside the checkout');
  if(fs.existsSync(target)) throw Error('Output already exists');
  for(const asset of PUBLIC) {
    const input=path.join(root,asset);
    if(fs.realpathSync(input)!==input || !fs.lstatSync(input).isFile())
      throw Error('Not a regular checkout asset: '+asset);
  }
  fs.mkdirSync(target);
  try {
    for(const asset of PUBLIC) {
      const destination=path.join(target,asset);
      fs.mkdirSync(path.dirname(destination),{recursive:true});
      fs.copyFileSync(path.join(root,asset),destination,fs.constants.COPYFILE_EXCL);
    }
    fs.writeFileSync(path.join(target,'.nojekyll'),'',{flag:'wx'});
  } catch (error) {
    fs.rmSync(target,{recursive:true,force:true});
    throw error;
  }
  return target;
}
module.exports={stage,ENTRY,PUBLIC};
if(require.main===module) {
  try { console.log(stage(process.argv[2])); }
  catch(error) { console.error(error.message); process.exitCode=1; }
}
