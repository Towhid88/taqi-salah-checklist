// Run with CHROME_PATH set to a Chromium browser executable.
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {resolve,extname,join,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';

const root=resolve('.');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=createServer(async (req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if (!file.startsWith(root+'\\') && !file.startsWith(root+'/')) {
    res.writeHead(404).end();
    return;
  }
  try {
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(body);
  } catch { res.writeHead(404).end(); }
});
const profile=await mkdtemp(join(tmpdir(),'salah-browser-'));
try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=process.env.TEST_FILE
    ? pathToFileURL(join(root,'index.html')).href
    : 'http://127.0.0.1:'+server.address().port+'/';
  const chrome=process.env.CHROME_PATH;
  if (!chrome) throw new Error('Set CHROME_PATH to a Chromium browser executable.');
  const html=await new Promise((resolve,reject)=>{
    const child=spawn(chrome,['--headless','--disable-gpu','--no-first-run','--enable-logging=stderr','--user-data-dir='+profile,'--virtual-time-budget=5000','--dump-dom',url],{windowsHide:true});
    let output='',errors='';
    child.stdout.on('data',chunk=>output+=chunk);
    child.stderr.on('data',chunk=>errors+=chunk);
    const timer=setTimeout(()=>{child.kill();reject(new Error('Browser timed out.'));},45000);
    child.on('error',error=>{clearTimeout(timer);reject(error);});
    child.on('close',code=>{
      clearTimeout(timer);
      if (code!==0) reject(new Error(errors||'Browser exited '+code));
      else {
        if (errors.includes('CONSOLE')) console.warn(errors.split('\n').filter(line=>line.includes('CONSOLE')).join('\n'));
        resolve(output);
      }
    });
  });
  assert.ok(/class="startup-notice" role="alert" hidden/.test(html),'Startup warning is visible.');
  assert.equal((html.match(/<article class="prayer-card">/g)||[]).length,5);
  assert.equal((html.match(/class="task-row /g)||[]).length,5);
  assert.equal((html.match(/class="garden-flower /g)||[]).length,10);
  assert.match(html,/7 complete days/);
  console.log('Browser smoke test passed.');
} finally {
  server.close();
  if (dirname(resolve(profile))===resolve(tmpdir()) && basename(profile).startsWith('salah-browser-')) {
    await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
  }
}
