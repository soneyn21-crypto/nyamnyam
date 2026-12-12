"""Offline rating experiments only. No player accounts, rewards or live ladder."""
import json
import math
import random
import sqlite3
from statistics import mean

BASE = 1500


def expected(a, b):
    return 1 / (1 + 10 ** ((b-a)/400))


def change(a, b, score, k):
    # Apply the same rounded transfer to both players, conserving the total.
    return round(k * (score - expected(a, b)))


class Ladder:
    """Disposable local results ledger. Season is fixed when the server starts a round."""
    def __init__(self, path, k, placements):
        self.k, self.placements = k, placements
        self.db = sqlite3.connect(path)
        self.db.executescript("""
          CREATE TABLE IF NOT EXISTS results(
            match TEXT PRIMARY KEY, season TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL,
            result TEXT NOT NULL, reason TEXT NOT NULL);
          CREATE TABLE IF NOT EXISTS ratings(
            season TEXT, player TEXT, mmr INTEGER, games INTEGER, PRIMARY KEY(season,player));
        """)

    def settle(self, match, season, a, b, result, reason):
        if a == b or not all(isinstance(s,str) and s.strip() for s in (a,b,season,match)):
            raise ValueError('invalid participants or match')
        if result=='cancelled':
            if reason not in ('engine','cancelled'):raise ValueError('invalid cancellation')
        elif (result not in ('win','loss','draw') or
              reason not in ('cleared','overflow','overtime','leave','disconnect') or
              (reason=='leave' and result=='draw')):
            raise ValueError('invalid outcome')
        row = (match,season,a,b,result,reason)
        with self.db:
            added = self.db.execute('INSERT OR IGNORE INTO results VALUES(?,?,?,?,?,?)',row)
            if not added.rowcount:
                if self.db.execute('SELECT * FROM results WHERE match=?',(match,)).fetchone()!=row:
                    raise ValueError('conflicting replay')
                return False
            # Trial policy: no rating change for two simultaneous connection failures.
            if result=='cancelled' or (result=='draw' and reason=='disconnect'):
                return True
            def rating(player):
                self.db.execute('INSERT OR IGNORE INTO ratings VALUES(?,?,?,0)',(season,player,BASE))
                return self.db.execute('SELECT mmr FROM ratings WHERE season=? AND player=?',
                                       (season,player)).fetchone()[0]
            delta = change(rating(a),rating(b),dict(win=1,loss=0,draw=.5)[result],self.k)
            for name, amount in ((a,delta),(b,-delta)):
                self.db.execute('UPDATE ratings SET mmr=mmr+?,games=games+1 WHERE season=? AND player=?',
                                (amount,season,name))
            return True

    def standings(self, season, me, limit=10):
        # Rank across the full eligible population before selecting the personal row.
        return self.db.execute("""
            SELECT * FROM (
                SELECT rank() OVER(ORDER BY mmr DESC) AS place,player,mmr,games
                FROM ratings WHERE season=? AND games>=?
            ) WHERE place<=? OR player=? ORDER BY place,player
        """,(season,self.placements,limit,me)).fetchall()


def simulate(seed, k, placements, expand, arrivals, seconds=3600):
    """Synthetic arrivals. No duplicate players in queue or in a 180s match."""
    count=500
    rng=random.Random(seed)
    skill=[rng.gauss(BASE,190) for _ in range(count)]
    mmr=[BASE]*count
    played=[0]*count
    available=set(range(count))
    returns={}
    queue={}
    waits, gaps, errors=[],[],[]
    abandoned=0
    arrival_rng=random.Random(seed+1)
    for t in range(seconds):
        # Apply ratings when the match completes, never while a player is queued.
        for a,b,delta in returns.pop(t,[]):
            for i,d in ((a,delta),(b,-delta)):
                available.add(i)
                mmr[i]+=d
                played[i]+=1
                if played[i]==placements:errors.append(abs(mmr[i]-skill[i]))
        if available and arrival_rng.random()<arrivals:
            i=arrival_rng.choice(sorted(available))
            available.remove(i)
            queue[i]=t
        for i in list(queue):
            if i not in queue:continue
            age=t-queue[i]
            if age>=60:
                abandoned+=1
                available.add(i)
                del queue[i]
                continue
            def window(wait):
                return min(400,75+expand*(wait//10))
            candidates=[j for j in queue if j!=i and t-queue[j]<60 and
                        abs(mmr[i]-mmr[j])<=min(window(age),window(t-queue[j]))]
            if not candidates:continue
            j=min(candidates,key=lambda n:(abs(mmr[i]-mmr[n]),queue[n],n))
            waits.extend([t-queue.pop(i),t-queue.pop(j)])
            gaps.append(abs(skill[i]-skill[j]))
            score=int(rng.random()<expected(skill[i],skill[j]))
            returns.setdefault(t+180,[]).append((i,j,change(mmr[i],mmr[j],score,k)))
    assert sum(mmr)==count*BASE
    assert len(available)+len(queue)+2*sum(map(len,returns.values()))==count
    return dict(seed=seed,k=k,placements=placements,expand=expand,arrivals=arrivals,
                matches=len(gaps),abandoned=abandoned,placed=len(errors),
                p95Wait=sorted(waits)[math.ceil(.95*len(waits))-1] if waits else None,
                meanSkillGap=round(mean(gaps),1) if gaps else None,
                placementError=round(mean(errors),1) if errors else None)


if __name__=='__main__':
    print(json.dumps([simulate(seed,k,n,w,r,14400) for seed in (2712,2713,2714) for r in (.1,.8)
                      for k in (24,48) for n in (5,10) for w in (0,50)],indent=2))
