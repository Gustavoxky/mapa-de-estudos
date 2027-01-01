#!/bin/bash
# Publicar uma versão é pedir ao processo atual que saia. O supervisor liga o próximo.
date +%s >> /app/publicacoes
kill -TERM "$(cat /app/pid)"
