"""Shared page helpers for tests of the automatic (timed) board merge.

card-fit (9123eab) removed the manual merge UI (#suggestPairs comparison cards,
mergeNeedsPreview, comparisonChoices, tap-to-merge). Merges now happen in
updateAutoMerge() during the fight clock: a pair waits 0.6 s, then merges.
Same-species pairs go first; two different same-grade units are kept while the
board has a free cell (so an upgrade never eats a unit the player still has room
for). A locked unit (u.mergeLocked) never merges.

AUTO_TICK is a JS function source: (n=3, dt=.35) => merges made. It runs the real
updateAutoMerge with the fight clock forced on, then restores the old flags, so a
test can step the timer deterministically without the animation loop.
"""

AUTO_TICK = """(n=3,dt=.35)=>{
 const keep=[playing,paused,selected],before=player.merges||0;
 playing=true;paused=false;selected=-1;
 try{for(let k=0;k<n;k++){waitingArrival=null;updateAutoMerge(player,dt)}}
 finally{playing=keep[0];paused=keep[1];waitingArrival=null}
 return (player.merges||0)-before;
}"""

# Install the helper as window.autoTick for use inside larger evaluate() blocks.
INSTALL = "window.autoTick=" + AUTO_TICK


def fill_locked(js_board_from=2):
    """JS snippet: fill the rest of player.board with locked filler units (no pairs)."""
    return (f"for(let i={js_board_from};i<N;i++){{if(!player.board[i]){{"
            "player.board[i]=makeUnit(dish('raw0'),1+(i%9),0);player.board[i].mergeLocked=true}}")
