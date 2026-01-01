#!/bin/sh

COMPOSITE=/usr/bin/composite

#ls -l original/*.jpg \
#    | awk -F\/ '{print "$COMPOSITE -gravity SouthEast logo.png original/"$(NF)" watermarked/"$(NF)}' \
#    | sh

for i in original/*.jpg;
do
echo Traitement de $i
$COMPOSITE -gravity South logo-w-150.png $i watermarked/$i
done;


#for i in original/*.jpg;
#do
#echo Traitement de $i
#$COMPOSITE -gravity North logo-white-w-250.png $i watermarked-white/$i
#done;