cd ~/r3; o=$1; shift; [ -f set5/$o.jpg ] && exit 0
env $1 ~/bv/bin/python $2 set5/tmp-$o.jpg ${@:3} 1280 720 36 > set5/$o.log 2>&1 && mv set5/tmp-$o.jpg set5/$o.jpg
