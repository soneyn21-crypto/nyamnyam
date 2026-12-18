// Only this guest test build can see these saves. Never import a live account.
(()=>{
 'use strict'
 window.crownTrial=new URLSearchParams(location.search).get('trial')==='1'
 if(window.crownTrial){
  for(const key of ['localStorage','sessionStorage']){
   const memory=new Map()
   Object.defineProperty(window,key,{value:Object.freeze({
    getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)
   })})
  }
  localStorage.setItem('nyamnyam.play.tutorial.v1','done')
  return
 }
 const prefix='nyam.crownTest.v1.'
 for(const key of ['localStorage','sessionStorage']){
  const native=window[key]
  const scoped=Object.freeze({
   getItem:k=>native.getItem(prefix+k),
   setItem:(k,v)=>native.setItem(prefix+k,v),
   removeItem:k=>native.removeItem(prefix+k)
  })
  Object.defineProperty(window,key,{value:scoped})
 }
 addEventListener('storage',e=>{if(!e.key?.startsWith(prefix))e.stopImmediatePropagation()},true)
})()
