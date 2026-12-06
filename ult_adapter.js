/* Load registry.js and remaster-fx.js first. This adapter is visual-only. */
function createUnitUltimateLayer(registry=UltimateRegistry, effects=UltimateRemaster) {
  const queue=effects.createQueue();
  const roster=new Map(registry.units.map(unit=>[unit.id,unit]));
  return {
    lookup(id,skill) {
      return roster.get(id)?.routes.find(route=>
        route.event===skill?.e&&route.kind===skill?.k&&route.name===skill?.n)??null;
    },
    enqueue(route,{x,y,visualStart,visualDuration,retireAt=visualStart+visualDuration,size},now,low) {
      if(!route||route.integration!=="decorations-only"||![visualStart,visualDuration,retireAt].every(Number.isFinite)
        ||visualDuration<=0||retireAt<visualStart+visualDuration)return false;
      return queue.add({family:route.family,x,y,startAt:visualStart,duration:retireAt-visualStart,size},now,low);
    },
    drawBackground(ctx,now,low) {return queue.render(ctx,now,low)},
    clear() {queue.clear()}
  };
}
