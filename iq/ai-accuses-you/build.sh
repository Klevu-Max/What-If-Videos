#!/bin/bash
cd "$(dirname "$0")" && cat src/*.js > scene.js && node --check scene.js
