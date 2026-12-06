set -e
cd /home/claude/nyamnyam
git fetch -q origin main:refs/remotes/origin/main && git rebase -q origin/main
rsync_copy(){ :; }
if [ -f /tmp/nsw_new.js ]; then mv /tmp/nsw_new.js /tmp/nsw.js; else cp /home/claude/nyamnyam/sw.js /tmp/nsw.js; fi
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name CLAUDE.md ! -name .nojekyll -exec rm -rf {} +
cp -r /home/claude/fruit/. .
cp /tmp/nsw.js sw.js; python3 /tmp/genav.py .
v=$(grep -o "nyamdef-v[0-9]*" sw.js | grep -o "[0-9]*$"); sed -i "s/nyamdef-v$v/nyamdef-v$((v+1))/" sw.js
git add -A && git commit -qm "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01JkyWUD6WA1SVn4BZZMJzdr" && git -c push.negotiate=true push -q origin main 2>&1 | grep -v negotiat || true; git push -q origin main:gh-pages; git log --oneline -1; grep -o "nyamdef-v[0-9]*" sw.js
