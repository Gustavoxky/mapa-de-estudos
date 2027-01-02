# Baixa o Mapa de estudos pronto para este computador, confere e abre. Rodar de novo atualiza.
# Tudo fica em ~\.mapa-de-estudos; para remover, apague essa pasta.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  $base = if ($env:MAPA_BASE) { $env:MAPA_BASE } else { 'https://github.com/Gustavoxky/mapa-de-estudos/releases/latest/download' }
  $destino = if ($env:MAPA_DESTINO) { $env:MAPA_DESTINO } else { Join-Path $HOME '.mapa-de-estudos' }
  $arquivo = 'mapa-de-estudos-windows-x64.zip'
  $tmp = Join-Path $destino ('baixando-' + [guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Force $tmp | Out-Null
  try {
    Write-Host "Baixando $arquivo..."
    Invoke-WebRequest -UseBasicParsing "$base/$arquivo" -OutFile "$tmp\$arquivo"
    Invoke-WebRequest -UseBasicParsing "$base/SHA256SUMS" -OutFile "$tmp\SHA256SUMS"
    $linha = Get-Content "$tmp\SHA256SUMS" | Where-Object { $_.EndsWith(" $arquivo") }
    if (-not $linha -or (Get-FileHash "$tmp\$arquivo" -Algorithm SHA256).Hash -ne $linha.Split(' ')[0]) { throw 'O arquivo baixado nao confere. Nada foi instalado.' }
    Expand-Archive "$tmp\$arquivo" -DestinationPath $tmp
    $app = Join-Path $destino 'mapa-de-estudos'
    if (Test-Path $app) { Remove-Item -Recurse -Force $app }
    Move-Item "$tmp\mapa-de-estudos" $app
  } finally { Remove-Item -Recurse -Force $tmp }
  Write-Host "Instalado. Para abrir de novo: $app\iniciar.bat"
  if ($env:MAPA_SO_INSTALAR -ne '1') { & "$app\iniciar.bat" }
}
