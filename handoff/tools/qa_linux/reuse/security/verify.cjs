"use strict";
const fs=require("node:fs"), path=require("node:path");
const {spawnSync}=require("node:child_process");
const {createHash}=require("node:crypto");
const {run}=require("./defense.test.cjs");
const checks={
 localSave:/\blocalStorage\b/g,
 clientClock:/\bDate\.now\(|\bnew Date\(/g,
 dynamicMarkup:/\binnerHTML\s*=/g,
 outboundLiteral:/(?:fetch|import)\s*\(\s*["']https?:\/\//g,
 credentialPattern:/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|AIza[A-Za-z0-9_-]{35}|sk_live_[A-Za-z0-9]{16,})\b/g,
 browserCookie:/\bdocument\.cookie\b/g,
 requestExecution:/\b(?:eval|new Function)\s*\(/g
};
const filename=/\.(?:[cm]?js|html|json|webmanifest|css|env|toml|ya?ml)$/i;
function scan(root){
  const found=[], hashes={}; let count=0;
  function visit(dir){
    for(const e of fs.readdirSync(dir,{withFileTypes:true})){
      const f=path.join(dir,e.name),name=path.relative(root,f).split(path.sep).join("/");
      if(e.isSymbolicLink()||[".git","node_modules"].includes(e.name))continue;
      if(e.isDirectory()){visit(f);continue}
      if(!e.isFile()||(!filename.test(name)&&!e.name.startsWith(".env")))continue;
      const b=fs.readFileSync(f);
      if(b.length>8*1024*1024){found.push({file:name,kind:"oversize_review"});continue}
      hashes[name]=createHash("sha256").update(b).digest("hex"); count++;
      b.toString("utf8").split(/\r?\n/).forEach((line,i)=>{
        for(const [kind,pat] of Object.entries(checks)){
          pat.lastIndex=0;if(pat.test(line))found.push({kind,file:name,line:i+1});
        }
        if(/(?:<script|<link)[^>]+(?:src|href)\s*=\s*["'](?:https?:)?\/\//i.test(line))found.push({kind:"external_dependency_review",file:name,line:i+1});
      });
      if(/(?:^|\/)(?:package(?:-lock)?\.json|pnpm-lock\.yaml|yarn\.lock)$/.test(name))found.push({kind:"dependency_manifest_review",file:name});
      if(e.name.startsWith(".env"))found.push({kind:"secret_file_review",file:name});
    }
  }
  visit(root);
  return {count,hashes,found,status:found.some(x=>["credentialPattern","secret_file_review"].includes(x.kind))?"fail":"review"};
}
async function main(){
  const [root,out,runner,...extra]=process.argv.slice(2);
  if(!root||!out||extra.some(x=>x!=="--smoke"))throw Error("node verify.cjs <게임 폴더> <결과 폴더> [모바일 run.cjs] [--smoke]");
  const game=fs.realpathSync(root), target=path.resolve(out), relative=path.relative(game,target);
  if(!(relative.startsWith(".."+path.sep)||path.isAbsolute(relative)))throw Error("게임 밖의 결과 폴더를 지정하세요");
  if(fs.existsSync(target))throw Error("새 결과 폴더를 지정하세요");
  fs.mkdirSync(path.dirname(target),{recursive:true});fs.mkdirSync(target);
  const staticResult=scan(game);
  let defense;
  try{defense=await run()}catch(error){defense={passed:false,error:error.name}}
  let mobile={state:"not-run"};
  if(runner&&staticResult.status!=="fail"&&defense.passed){
    const r=spawnSync(process.execPath,[path.resolve(runner),"--target",game,"--output",path.join(target,"mobile"),...extra],{stdio:"inherit"});
    mobile={state:r.status===0?"runner-pass":"failed",exit:r.status,smoke:extra.includes("--smoke")};
  }
  fs.writeFileSync(path.join(target,"security-results.json"),JSON.stringify({static:staticResult,defense,mobile},null,2));
  console.log(path.join(target,"security-results.json"));
  if(staticResult.status==="fail"||!defense.passed||mobile.state==="failed")process.exitCode=1;
}
main().catch(e=>{console.error(e.message);process.exitCode=2});
