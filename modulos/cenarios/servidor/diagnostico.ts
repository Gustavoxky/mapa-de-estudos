import { statfs } from "node:fs/promises";
import os from "node:os";
import { rodar, type Saida } from "@/modulos/cenarios/servidor/docker";

export type Sistema = "macos" | "windows" | "linux";
export type Ferramenta = {
  nome: string; estado: "pronto" | "ausente" | "parado" | "antigo" | "sem-permissao"; versao?: string;
  ajuda?: string; comando?: string; endereco?: string;
};
export type Diagnostico = {
  sistema: Sistema; nomeSistema: string; arquitetura: string; processadores: number; memoria: number; disco: number | null;
  ferramentas: Ferramenta[]; avisos: string[]; pronto: boolean;
};

const MINIMO = { docker: [24, 0], compose: [2, 20] } as const;
const PAGINA = { macos: "https://docs.docker.com/desktop/setup/install/mac-install/", windows: "https://docs.docker.com/desktop/setup/install/windows-install/", linux: "https://docs.docker.com/engine/install/" };
const INSTALAR = { macos: "brew install --cask docker", windows: "winget install -e --id Docker.DockerDesktop", linux: undefined };
const LIGAR = { macos: "open -a Docker", windows: undefined, linux: "sudo systemctl start docker" };

export const sistemaDe = (plataforma: string): Sistema => (plataforma === "darwin" ? "macos" : plataforma === "win32" ? "windows" : "linux");
const versaoDe = (texto: string) => /(\d+)\.(\d+)(\.\d+)?/.exec(texto);
const antiga = (v: RegExpExecArray, [maior, menor]: readonly [number, number]) => Number(v[1]) < maior || (Number(v[1]) === maior && Number(v[2]) < menor);

/** `cliente`, `servico` e `compose` são as saídas de docker --version, docker info e docker compose version. */
export function avaliar(so: Sistema, cliente: Saida, servico: Saida, composicao: Saida): Ferramenta[] {
  const v = cliente.codigo === 0 ? versaoDe(cliente.texto) : null;
  if (!v) {
    return [{ nome: "Docker", estado: "ausente", ajuda: so === "windows" ? "Instale o Docker Desktop, que usa o WSL 2, e reinicie o computador se ele pedir." : "Instale o Docker e confira de novo.", comando: INSTALAR[so], endereco: PAGINA[so] }];
  }
  const ferramentas: Ferramenta[] = [antiga(v, MINIMO.docker)
    ? { nome: "Docker", estado: "antigo", versao: v[0], ajuda: `É preciso a versão ${MINIMO.docker.join(".")} ou mais nova.`, endereco: PAGINA[so] }
    : { nome: "Docker", estado: "pronto", versao: v[0] }];
  const negado = /permission denied/i.test(servico.erro + servico.texto);
  ferramentas.push(servico.codigo === 0
    ? { nome: "Serviço do Docker", estado: "pronto" }
    : negado
      ? { nome: "Serviço do Docker", estado: "sem-permissao", ajuda: "Seu usuário não pode usar o Docker. Entrar no grupo docker equivale a dar acesso de administrador: decida antes de executar, e depois saia e entre de novo na sessão.", comando: "sudo usermod -aG docker $USER", endereco: "https://docs.docker.com/engine/install/linux-postinstall/" }
      : { nome: "Serviço do Docker", estado: "parado", ajuda: so === "linux" ? "O Docker está instalado, mas parado." : "Abra o Docker Desktop e espere ele iniciar.", comando: LIGAR[so] });
  const c = composicao.codigo === 0 ? versaoDe(composicao.texto) : null;
  ferramentas.push(!c
    ? { nome: "Docker Compose", estado: "ausente", ajuda: "Instale o plugin do Compose.", endereco: "https://docs.docker.com/compose/install/" }
    : antiga(c, MINIMO.compose)
      ? { nome: "Docker Compose", estado: "antigo", versao: c[0], ajuda: `É preciso a versão ${MINIMO.compose.join(".")} ou mais nova.`, endereco: "https://docs.docker.com/compose/install/" }
      : { nome: "Docker Compose", estado: "pronto", versao: c[0] });
  return ferramentas;
}

export async function diagnosticar(): Promise<Diagnostico> {
  const so = sistemaDe(os.platform());
  const [cliente, servico, composicao, disco] = await Promise.all([
    rodar(["--version"]), rodar(["info", "--format", "{{if .ServerErrors}}{{index .ServerErrors 0}}{{end}}{{.ServerVersion}} {{.MemTotal}}"]), rodar(["compose", "version", "--short"]),
    statfs(/* turbopackIgnore: true */ process.cwd()).then((d) => d.bavail * d.bsize, () => null),
  ]);
  const ferramentas = avaliar(so, cliente, servico, composicao);
  const memoriaDocker = Number(/ (\d+)\s*$/.exec(servico.texto)?.[1] ?? NaN);
  const avisos = [
    ...(memoriaDocker < 2e9 ? ["O Docker tem menos de 2 GB de memória. O cenário pode ficar lento: aumente o limite nas configurações dele."] : []),
    ...(disco !== null && disco < 3e9 ? ["Há menos de 3 GB livres no disco. A imagem do PostgreSQL ocupa cerca de 700 MB."] : []),
  ];
  const wsl = so === "linux" && /microsoft/i.test(os.release());
  return {
    sistema: so, nomeSistema: { macos: "macOS", windows: "Windows", linux: wsl ? "Linux no WSL" : "Linux" }[so], arquitetura: os.arch(),
    processadores: os.cpus().length, memoria: os.totalmem(), disco, ferramentas, avisos, pronto: ferramentas.every((f) => f.estado === "pronto"),
  };
}
