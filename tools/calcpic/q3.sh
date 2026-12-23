cd /root/r3; for n in 4 1 2 8 3 6 5 10; do for f in bare plaster hashemi glass paint cladding marble graffiti stone; do echo $n $f; done; done | xargs -P2 -L1 bash one3.sh
