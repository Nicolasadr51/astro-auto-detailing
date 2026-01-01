#!/bin/sh

for i in *;
do
 echo "realname : " $i;
 x=`echo $i| cut -c7-50`; 
 echo "newname : " $x;
 y=`echo $x |sed -r 's/.{8}$/.png/'`;
 echo "goodname : " $y;
 cp $i ../simulateur-v2/$y
done;
