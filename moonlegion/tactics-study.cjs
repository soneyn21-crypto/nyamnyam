// Run all subsets of the three --strategy inputs without changing the game engine or test.cjs.
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict')
const mask=Number(process.argv[2])
assert(Number.isInteger(mask)&&mask>=0&&mask<8,'node tactics-study.cjs MASK (1 산개, 2 선점, 4 천검)')
const source=fs.readFileSync(path.join(__dirname,'test.cjs'),'utf8')
let driver=source
for(const [bit,line] of [[1,'G.order=2'],[2,'dest=G.posts.filter'],[4,'if(G.charge>99']]){
 const matches=source.split('\n').filter(s=>s.trimStart().startsWith(line))
 assert.equal(matches.length,1)
 if(!(mask&bit))driver=driver.replace(matches[0],'')
}
const args=process.argv
try{
 process.argv=[...args.slice(0,2),'--strategy']
 console.log('전술',mask,mask&1?'산개':'돌격',mask&2?'전초기지 선점':'직행',mask&4?'천검 사용':'천검 미사용')
 new Function('require','__dirname',driver)(require,__dirname)
}finally{process.argv=args}
