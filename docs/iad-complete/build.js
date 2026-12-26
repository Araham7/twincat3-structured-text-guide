/* Makes IAD-Complete-System.html: the page with all its scripts in one file, it opens on a phone or computer without internet. Run it after every change: node build.js. MIT License. */
'use strict';
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f);
const page = fs.readFileSync(at('index.html'), 'utf8').replace(/<script src="([^"?]+)[^"]*"><\/script>/g, (_, f) => '<script>\n' + fs.readFileSync(at(f), 'utf8').replace(/<\/script/g, '<\\/script') + '\n</script>');
fs.writeFileSync(at('IAD-Complete-System.html'), page);
