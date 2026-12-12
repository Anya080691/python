'use strict';
const CDN='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let loading=null,busy=false;
function getRuntime(){
 if(!loading)loading=(async()=>{if(typeof self.loadPyodide!=='function')importScripts(CDN+'pyodide.js');return await self.loadPyodide({indexURL:CDN});})().catch(e=>{loading=null;throw new Error('Не вдалося завантажити Python. Перевір підключення або підготуй офлайн-режим. '+e.message);});
 return loading;
}
self.onmessage=async({data})=>{
 if(busy)return;busy=true;
 try{
 const rt=await getRuntime(), lines=String(data.stdin||'').replace(/\r\n?/g,'\n');
 const input=lines===''?[]:lines.endsWith('\n')?lines.slice(0,-1).split('\n'):lines.split('\n');
 let output='';
 rt.setStdin({stdin:()=>input.shift()});
 rt.setStdout({batched:line=>output+=line+'\n'});
 rt.setStderr({batched:line=>output+=line+'\n'});
 const source=String(data.code||'');
 try{await rt.loadPackagesFromImports(source);}catch(e){if(!/SyntaxError/.test(e.message))throw e;}
 const plotting=/^\s*(?:from|import)\s+matplotlib\b/m.test(source);
 if(plotting)await rt.runPythonAsync('import matplotlib; matplotlib.use("Agg")');
 const globals=rt.runPython('dict(__name__="__main__")'); let plot='';
 try{
  await rt.runPythonAsync(source,{globals});
  if(plotting)plot=await rt.runPythonAsync('import io as _p_io, base64 as _p_b64, matplotlib.pyplot as _p_plt\n_p_png = _p_io.BytesIO()\n_p_plt.gcf().savefig(_p_png,format="png",bbox_inches="tight") if _p_plt.get_fignums() else None\n_p_b64.b64encode(_p_png.getvalue()).decode("ascii") if _p_plt.get_fignums() else ""');
 }
 finally{globals.destroy();await rt.runPythonAsync('import sys; sys.stdout.flush(); sys.stderr.flush()');if(plotting)await rt.runPythonAsync('import matplotlib.pyplot as _p_plt; _p_plt.close("all")');}
 self.postMessage({ok:true,output,plot});
 }catch(err){const msg=String(err?.message||err);const tail=msg.split('\n').filter(Boolean).at(-1);self.postMessage({ok:false,error:'Помилка: '+(tail||msg)});}
 finally{busy=false;}
};
