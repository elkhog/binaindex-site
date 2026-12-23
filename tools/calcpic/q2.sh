cd /root/r3
one(){ o=$1; shift; [ -f set2/$o.jpg ] || { v/bin/python $1 set2/tmp.jpg "${@:2}" >q.last 2>&1 && mv set2/tmp.jpg set2/$o.jpg; }; }
sed -i 's/adaptive_threshold = .02/adaptive_threshold = .03/' kit.py
one room-high room.py high; one room-mid room.py mid; one room-econ room.py econ; one room-bare room.py bare
one rebar-12-50 rebar.py 12 50 1280 720 40; one cement-100 cement.py 100 1280 720 40; one alu-wide-2 alu.py wide 2 1280 720 48; one cost cost.py 1280 720 48
for n in 10 20 40 200 400; do one cement-$n cement.py $n 1280 720 32; done
for s in square wide tall door; do for n in 1 2 3 4; do one alu-$s-$n alu.py $s $n 1280 720 32; done; done
for d in 12 16 10 8 25 20 32; do for n in 1 10 50 100; do one rebar-$d-$n rebar.py $d $n 1280 720 28; done; done
exec bash q.sh
