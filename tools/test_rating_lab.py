"""Run python -m unittest tools.test_rating_lab from the game repository."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from tools.rating_lab import Ladder, simulate, BASE


class TestRatingLab(unittest.TestCase):
    def setUp(self):
        folder=TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path=Path(folder.name)/'test.sqlite'
        self.ladder=Ladder(self.path,k=24,placements=2)
        self.addCleanup(self.ladder.db.close)

    def test_restart_and_late_result(self):
        game=('game1','S1','A','B','win','cleared')
        self.assertTrue(self.ladder.settle(*game))
        self.assertFalse(self.ladder.standings('S1','A'))
        self.ladder.db.close()
        replay=Ladder(self.path,24,2)
        self.addCleanup(replay.db.close)
        self.assertFalse(replay.settle(*game))
        with self.assertRaises(ValueError):replay.settle('game1','S2','A','B','loss','leave')
        replay.settle('game2','S2','A','B','draw','overtime')
        replay.settle('game3','S1','A','B','win','leave')
        self.assertEqual(replay.standings('S1','B',1),[(1,'A',1523,2),(2,'B',1477,2)])
        self.assertFalse(replay.standings('S2','A'))

    def test_ties_and_no_contest(self):
        for j,reason in enumerate(['engine','cancelled','disconnect']):
            self.ladder.settle(str(j),'S','A','B','draw' if j==2 else 'cancelled',reason)
        self.assertEqual(self.ladder.db.execute('SELECT count(*) FROM ratings').fetchone(),(0,))
        for j in range(2):self.ladder.settle(str(j+3),'S','A','B','draw','overflow')
        self.assertEqual(self.ladder.standings('S','C',1),[(1,'A',BASE,2),(1,'B',BASE,2)])
        with self.assertRaises(ValueError):self.ladder.settle('5','S','A','A','win','cleared')
        with self.assertRaises(ValueError):self.ladder.settle('5','S','A','B','draw','leave')

    def test_atomic_rollback(self):
        self.ladder.db.execute("""CREATE TRIGGER fail_second BEFORE UPDATE ON ratings
           WHEN NEW.player='B' BEGIN SELECT RAISE(ABORT,'test'); END""")
        import sqlite3
        with self.assertRaises(sqlite3.IntegrityError):
            self.ladder.settle('abc','S','A','B','loss','disconnect')
        for table in ('ratings','results'):
            self.assertEqual(self.ladder.db.execute('SELECT count(*) FROM '+table).fetchone(),(0,))

    def test_reproducibility(self):
        run=simulate(1,24,5,50,.1)
        self.assertEqual(run,simulate(1,24,5,50,.1))
        self.assertLess(run['p95Wait'],60)
        self.assertEqual(simulate(1,24,5,50,0)['matches'],0)


if __name__=='__main__':unittest.main()
