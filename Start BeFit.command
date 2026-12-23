#!/bin/bash
# Double-click to run the BeFit website on this Mac. Close the window to stop it.
cd "$(dirname "$0")" || exit 1
export PATH="$PWD/.tools/node/bin:$PATH"
[ -d node_modules ] || npm install
npm run dev -- --open
