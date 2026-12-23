#!/bin/bash
cd /home/claude/rpg3d/build
for t in skt r2t r1t t5 m1t m2t m3t m5t m6t m7t m8t m9t m10t m11t; do
  [ -f $t.js ] || continue
  pkill -f chromium; sleep 1
  if [ $t = r2t ]; then KEEPDRAFT=1 timeout 330 node $t.js > /tmp/ra_$t.log 2>&1; else timeout 330 node $t.js > /tmp/ra_$t.log 2>&1; fi
  echo "$t pass=$(grep -c '^PASS' /tmp/ra_$t.log) fail=$(grep -c '^FAIL' /tmp/ra_$t.log) exit=$?" >> /tmp/ra_summary.log
done
echo DONE >> /tmp/ra_summary.log
