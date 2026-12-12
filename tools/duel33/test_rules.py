"""Pure server boundary tests. No clients, browser, ledgers or data outside tempdir."""
import tempfile
import unittest
from pathlib import Path
from server import Match


class Rules(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path=Path(tmp.name)/'rank.db'

    def match(self,season='s1',players=('a','b')):
        match=Match(self.path,season,list(players))
        self.addCleanup(match.ladder.db.close)
        return match

    async def test_placement_and_season(self):
        for i in range(5):
            match=self.match()
            self.assertEqual(match.ladder.k,48)
            self.assertEqual(match.ratings(),[(1000,i),(1000,i)])
            match.settle('draw','overtime')
        self.assertEqual(match.ladder.standings('s1','a'),[(1,'a',1000,5),(1,'b',1000,5)])
        rated=self.match()
        self.assertEqual(rated.ladder.k,28)
        rated.settle('win','overflow')
        self.assertEqual(rated.ratings(),[(1014,6),(986,6)])
        self.assertEqual(self.match('s2').ratings(),[(1000,0),(1000,0)])

    async def test_timeout_boundary(self):
        match=self.match()
        match.task=True
        match.last=[10.,50.]
        match.clock=lambda:54.999
        match.expire()
        self.assertIsNone(match.result)
        match.clock=lambda:55.
        match.expire()
        self.assertEqual(match.result['reason'],'disconnect')
        self.assertEqual(match.ratings(),[(976,1),(1024,1)])
        match.settle('win','overflow')
        self.assertEqual(match.ratings(),[(976,1),(1024,1)])
        with self.assertRaises(ValueError):
            match.ladder.settle(match.id,'s1','a','b','win','overflow')
        both=self.match()
        both.task=True
        both.last=[5.,6.]
        both.clock=lambda:53.
        both.expire()
        self.assertEqual(both.ratings(),match.ratings())
        self.assertEqual(both.result['outcome'],'draw')

    async def test_atomic_failure(self):
        m=self.match()
        db=m.ladder.db
        with db:
            db.execute("CREATE TEMP TRIGGER fail BEFORE UPDATE ON ratings BEGIN SELECT RAISE(ABORT,'stop'); END")
        import sqlite3
        with self.assertRaises(sqlite3.IntegrityError):
            m.settle('win','cleared')
        self.assertIsNone(m.result)
        self.assertEqual(m.ratings(),[(1000,0),(1000,0)])
        self.assertEqual(db.execute('SELECT count(*) FROM audit').fetchone(),(0,))
        self.assertEqual(db.execute('SELECT count(*) FROM results').fetchone(),(0,))

    async def test_range_and_cancel(self):
        m=self.match()
        m.settle('cancelled','engine')
        self.assertEqual(m.ratings(),[(1000,0),(1000,0)])
        for difference in [100,101]:
            with m.ladder.db as db:
                db.execute("UPDATE ratings SET mmr=? WHERE player='b'",(1000+difference,))
            if difference==100:self.match()
            else:
                with self.assertRaises(ValueError):self.match()

if __name__=='__main__':
    unittest.main(verbosity=2)
