#!/usr/bin/env bash
# play.sh <table> <player> '<json>'  - send your turn, wait for everyone, print what you see next
curl -sS --max-time 280 -X POST --data-binary "$3" "http://127.0.0.1:8771/$1/$2"
