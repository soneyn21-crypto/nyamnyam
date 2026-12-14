"""Run tools/test_dense_clock.py on a legal 7x4 formation. Pass the same PLAY_URL."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools'))
import test_dense_clock as clock

if __name__ == '__main__':
    # Use all 18 perimeter cells and two ranged gJellies in the interior.
    # Leave the original event collection, timings and assertions intact.
    start = clock.PROBE.index('   // Keep melee beside the lane.')
    end = clock.PROBE.index('   s.board[slot]', start)
    clock.PROBE = clock.PROBE[:start] + """
   const slot=[0,1,2,3,4,5,6,7,13,10,17,14,20,21,22,23,24,25,26,27][i];
   const id=slot===10||slot===17?'gJelly':ids[i%8];
""" + clock.PROBE[end:]
    clock.main()
