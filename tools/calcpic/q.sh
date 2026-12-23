cd /root/r3
one(){ [ -f set/$1.jpg ] || { v/bin/python house.py set/tmp.jpg $2 $3 1280 720 28 >q.last 2>&1 && mv set/tmp.jpg set/$1.jpg; }; }
for n in 3 2 1 4 5; do
for s in found frame brick; do STAGE=$s one house-$n-$s $n hashemi; done
for f in hashemi paint graffiti stone marble cladding glass; do one house-$n-$f $n $f; done; done
