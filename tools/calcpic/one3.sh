cd /root/r3; n=$1; f=$2; o=set3/facade-$n-$f.jpg; [ -f $o ] && exit 0
BLOCK=1 v/bin/python house.py set3/tmp$n$f.jpg $n $f 1280 720 28 >set3/$n$f.log 2>&1 && mv set3/tmp$n$f.jpg $o
