// A comparative index for a full-health party. No rolls, cooldowns, temporary
// ailments, targeting or changes to simulation/save state. Compare all pets
// on the same footing even if one is currently in reserve.
const BattleRating={
 number(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')},
 context(kit=legacy){
  const P=G.perks,[blade,guard,command,armor]=G.talents||[0,0,0,0]
  const [weapon,coat,relic]=kit.equip,rank=kit.ranks[weapon]||1
  const boon=G.realm?.boon?.i,career=legacy.job==null?0:careerRank()
  const power=k=>gearPower(k,kit.ranks[k])
  const common=(1+.008*(G.stars||0))*(G.realm?1+.01*Realm.found():1)
  const period=(.3+.3+.47)*weaponTempo(weapon)/(1+.18*P[7])
  let combo=weaponDamage(weapon,rank)*(1+.35*P[0]+.08*bonds[8]+.05*bonds[25])*(2+1.67*(blade>=8?1.14:1))
  if(weapon===0)combo+=power(0)
  if(legacy.job===0)combo+=15+7*career+G.level*1.6
  // Credit dash and storm at half uptime, allowing for dodges and travel.
  const dash=(36+G.level*4)*(1+.3*P[1]+.12*bonds[16])*(hasSpirit(2)?1.25:1)/(1.7*(G.riding===3?.8:1)*.8**P[1]*(1-.08*bonds[10]))
  const storm=(26+G.level*2.65)*2.55*(1+.4*P[2]+.1*bonds[15])/(6*(1-.07*bonds[12])-(hasSpirit(3)?1:0))
  let attack=(combo/period+(dash+storm)*.5)*(1+.035*blade)*common*(boon===0?1.18:1)
  let life=H.max*(1+.025*P[3]+.02*P[6])/(1-.019*guard)/(guard>=8?.924:1)
  if(G.riding===2)life/=.9
  if(legacy.job===1)attack*=1+(.10+.04*career)*.3
  // Shield, sustain and utility are valued as partial fight averages.
  if(weapon===2)life+=power(2)*8
  if(weapon===1||weapon>=9)attack*=1+.025*rank
  if(coat===3)life+=power(3)*.65
  if(coat===5)attack+=power(5)*.5
  if(relic>=0)attack*=1+.025*kit.ranks[relic]
  const gear=i=>G.gates?.guild?Guild.boost(i)*.01:0
  const mark=i=>G.gates?.guild?Guild.sealBoost(i):0
  const hero=round(4*sqrt(attack*(1+gear(0))*(1+mark(0))*life/(1-gear(1))/(1-mark(3))))
  const offense=common*(1+gear(2))*(1+mark(1))*(1+.03*command)*(boon===1?1.15:1)*(G.order===0?1.15:G.order===2?.85:1)
  const defense=(1-gear(1))*(1-mark(2))*(1-.018*armor)*(armor>=8?.93:1)*(boon===2?.84:1)*(G.order===1?.88:1)*(1-.05*bonds[2])
  const shield=(coat===4?power(4)*.6:0)+(legacy.job===2?(14+6*career)*.4:0)
  return {hero,offense,defense,shield,command,period}
 },
 companion(u,ctx){
  const g=summonGrade(u),evo=tierOf(u.k),t=max(u.t||0,tier())
  const rate=max(.15,u.rate*(1-.06*bonds[7]))
  let attack=u.dmg*(1+.3*G.perks[5]+t*.17+.06*bonds[14])/rate
  if(u.role===1)attack*=1+.12*bonds[22]
  if(u.role===5)attack*=1+.10*bonds[29]
  const skill=(8+G.level*.81)*(1+.05*bonds[31])*(1+evo*.45)/4.2
  if(G.standardId===u.id)attack+=u.dmg*standardPower[g]/100/ctx.period
  // Grade and evolution strengthen sorties. Their whole instantaneous hit
  // would overstate the power of large parties sharing a cooldown.
  const sortie=(1+.18*g+.12*evo)*(ctx.command>=8?1.25:1)
  const damage=(attack+skill)*ctx.offense*(.7+.3*sortie)
  const life=(u.max+ctx.shield)/((.86-.06*t)*ctx.defense*(G.banner===(u.k>>3)?.75:1))
  return max(1,round(4*sqrt(damage*life)))
 },
 read(kit=legacy,list=G.units){
  const ctx=this.context(kit)
  let army=0,count=0
  for(const u of list)if(u.good&&!u.reserve&&u.hp>0){
   army+=this.companion(u,ctx);count++
  }
  return {hero:ctx.hero,army,total:ctx.hero+army,count}
 }
}
