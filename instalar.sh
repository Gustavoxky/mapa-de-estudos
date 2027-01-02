#!/bin/sh
# Baixa o Mapa de estudos pronto para este computador, confere e abre. Rodar de novo atualiza.
# Tudo fica em ~/.mapa-de-estudos; para remover, apague essa pasta.
set -eu
principal() {
  base=${MAPA_BASE:-https://github.com/Gustavoxky/mapa-de-estudos/releases/latest/download}
  destino=${MAPA_DESTINO:-$HOME/.mapa-de-estudos}
  case "$(uname -s)" in Darwin) so=macos inicio=iniciar.command ;; Linux) so=linux inicio=iniciar.sh ;; *) echo "Sistema sem pacote: $(uname -s)." >&2; exit 1 ;; esac
  case "$(uname -m)" in arm64|aarch64) cpu=arm64 ;; x86_64|amd64) cpu=x64 ;; *) echo "Processador sem pacote: $(uname -m)." >&2; exit 1 ;; esac
  # sob o Rosetta, o Mac com Apple Silicon diz ser Intel
  [ "$so" = macos ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null || echo 0)" = 1 ] && cpu=arm64
  for c in curl unzip; do command -v $c >/dev/null || { echo "Instale o $c e rode de novo." >&2; exit 1; }; done
  arquivo=mapa-de-estudos-$so-$cpu.zip
  mkdir -p "$destino"
  tmp=$(mktemp -d "$destino/baixando.XXXXXX")
  trap 'codigo=$?; rm -rf "$tmp"; exit $codigo' EXIT
  echo "Baixando ${arquivo}..."
  curl -fL --progress-bar -o "$tmp/$arquivo" "$base/$arquivo"
  curl -fsSL -o "$tmp/SHA256SUMS" "$base/SHA256SUMS"
  grep " $arquivo\$" "$tmp/SHA256SUMS" > "$tmp/soma"
  (cd "$tmp" && if command -v sha256sum >/dev/null; then sha256sum -c soma; else shasum -a 256 -c soma; fi) >/dev/null || { echo "O arquivo baixado não confere. Nada foi instalado." >&2; exit 1; }
  unzip -q "$tmp/$arquivo" -d "$tmp"
  rm -rf "$destino/app-anterior"
  [ -d "$destino/mapa-de-estudos" ] && mv "$destino/mapa-de-estudos" "$destino/app-anterior"
  mv "$tmp/mapa-de-estudos" "$destino/mapa-de-estudos"
  rm -rf "$destino/app-anterior" "$tmp"
  trap - EXIT
  echo "Instalado. Para abrir de novo: $destino/mapa-de-estudos/$inicio"
  [ "${MAPA_SO_INSTALAR:-}" = 1 ] || exec "$destino/mapa-de-estudos/$inicio" </dev/null
}
principal
