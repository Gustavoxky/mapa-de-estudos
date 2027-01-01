#!/bin/bash
# Uma máquina vazia, com o PostgreSQL instalado e os backups montados só para leitura.
chown postgres:postgres /dados
echo "Máquina de recuperação pronta. Os backups estão em /backup."
exec sleep infinity
