#!/bin/bash
# Por 8 segundos, o pagamento fica dez vezes mais lento: um disco ruim, uma pausa de coleta de lixo, um vizinho barulhento.
agora=$(date +%s)
echo "$agora $((agora + 8))" > /estado/engasgo
