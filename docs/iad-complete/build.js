/* Makes the two pages that are one file each, they open on a phone or computer without internet. Run it after every change: node build.js. MIT License.
   IAD-Complete-System.html = index.html with all its scripts. IAD-Run-Complete.html = run.html with all its scripts, the PLC program, the simulator and the 3D model. */
'use strict';
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), text = f => fs.readFileSync(at(f), 'utf8'), b64 = f => fs.readFileSync(at(f)).toString('base64');
const inside = f => text(f).replace(/<script src="([^"?]+)[^"]*"><\/script>/g, (_, q) => '<script>\n' + text(q).replace(/<\/script/g, '<\\/script') + '\n</script>');
fs.writeFileSync(at('IAD-Complete-System.html'), inside('index.html'));
const one = { 'IAD-IO.st': text('plc/IAD-IO.st'), 'IAD-Program.st': text('plc/IAD-Program.st'), bin: b64('iad-run.bin'), cab: b64('iad-cabinet.bin'), fine: b64('iad-fine.bin'), cabfine: b64('iad-cabinet-fine.bin'), wasm: b64('iad.wasm') };
const s = inside('run.html'), i = s.lastIndexOf('<script>'); fs.writeFileSync(at('IAD-Run-Complete.html'), s.slice(0, i) + '<script>window.IAD_ONE=' + JSON.stringify(one).replace(/<\//g, '<\\/') + ';</script>\n' + s.slice(i));
