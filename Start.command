#!/bin/bash
export OLLAMA_HOST=127.0.0.1:11436
cd "$(dirname "$0")"
if ! curl -fsS http://127.0.0.1:11436/api/tags >/dev/null 2>&1; then
 if [[ -x ../../bin/ollama ]]; then
   (cd ../../bin && LLAMA_ARG_DEVICE=none HOME="$PWD" ./ollama serve) &
   sleep 3
 elif [[ -x ../work/bin/ollama ]]; then
   (cd ../work/bin && LLAMA_ARG_DEVICE=none HOME="$PWD" ./ollama serve) &
   sleep 3
 elif command -v ollama >/dev/null; then
   LLAMA_ARG_DEVICE=none ollama serve &
   sleep 3
 fi
fi
if ! curl -fsS http://127.0.0.1:11436/api/tags | grep -q 'qwen2.5:1.5b'; then
 echo 'Model missing. Install Ollama and run ollama pull qwen2.5:1.5b to enable recommendations.'
fi
if curl -fsS http://127.0.0.1:8776 | grep -q GateBite; then
 open http://127.0.0.1:8776
else
 (sleep 2; open http://127.0.0.1:8776) &
 python3 host/service.py
fi
