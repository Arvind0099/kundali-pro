#!/bin/sh
# usage: sh test/run.sh test/t1.mjs
npx esbuild "$1" --bundle --platform=node --format=esm --log-level=error --outfile=test/.out.mjs && node test/.out.mjs
