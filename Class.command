#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export OLLAMA_HOST=127.0.0.1:11436
cache="$HOME/Library/Caches/GateBite"
mkdir -p "$cache"
chmod 700 "$cache"
cf=$(command -v cloudflared || true)
if [[ -z "$cf" ]]; then
 cf="$cache/cloudflared"
 if [[ ! -x "$cf" ]]; then
  [[ $(uname -m) == arm64 ]] || { echo "Install cloudflared for this Mac first."; exit 1; }
  curl -fLsS https://github.com/cloudflare/cloudflared/releases/download/2026.12.0/cloudflared-darwin-arm64.tgz -o "$cache/cf.tgz"
  echo "898c3fbb9660b56c1badc03e9cb978e9c503c206dc9ce611126da681de726d60  $cache/cf.tgz" | shasum -a 256 -c -
  tar -xzf "$cache/cf.tgz" -C "$cache" cloudflared
 fi
fi
if ! curl -fsS http://127.0.0.1:11436/api/tags >/dev/null 2>&1; then
 for folder in "../work/bin" "../../bin" "$HOME/Documents/Codex/2026-12-12/new-chat/work/bin"; do
  if [[ -x "$folder/ollama" ]]; then
   (cd "$folder"; HOME="$PWD" LLAMA_ARG_DEVICE=none exec ./ollama serve) >"${TMPDIR:-/tmp}/gatebite-model.log" 2>&1 &
   pid=$!
   break
  fi
 done
 if [[ -z "${pid:-}" ]]; then
   ollama serve >"${TMPDIR:-/tmp}/gatebite-model.log" 2>&1 &
   pid=$!
 fi
 trap 'kill "$pid" 2>/dev/null || true' EXIT
 sleep 4
fi
curl -fsS http://127.0.0.1:11436/api/tags | grep -q 'qwen2.5:1.5b' || { echo "Missing model. Check Ollama."; exit 1; }
echo "Testing public connection. Leave this window open for the class."
caffeinate -i python3 -u host/classroom.py "$cf"
