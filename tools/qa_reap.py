"""Linux CI wrapper for browser suites in containers whose PID 1 does not reap.

python tools/qa_reap.py python tools/verify_play.py
Only waits for descendants of the supplied command, never for unrelated jobs.
"""
import ctypes
import os
import subprocess
import sys


def main():
    if len(sys.argv)<2:
        raise SystemExit('Expected a command')
    if sys.platform.startswith('linux'):
        pr_set_child_subreaper=36
        if ctypes.CDLL(None).prctl(pr_set_child_subreaper,1,0,0,0):
            raise SystemExit('Unable to enable child subreaper')
    proc=subprocess.Popen(sys.argv[1:])
    if not sys.platform.startswith('linux'):
        return proc.wait()
    while True:
        try:
            pid,status=os.wait()
        except ChildProcessError:
            break
        if pid==proc.pid:
            proc.returncode=os.waitstatus_to_exitcode(status)
    return proc.returncode if proc.returncode is not None else 1


if __name__=='__main__':
    sys.exit(main())
