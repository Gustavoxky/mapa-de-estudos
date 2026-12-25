"""Lab 14, referencia: os doze chamados corrigidos.

 1. "Parcelei R$ 100,00 em 3 vezes, e a soma deu R$ 99,99."
 2. "As vendas da noite aparecem no relatorio do dia seguinte."
 3. "A lista de clientes sem compra ficou vazia depois que abrimos o balcao."
 4. "O resumo mostra o dobro do que a Ana gastou. So acontece com ela."
 5. "Clientes que ainda nao pagaram nada sumiram do resumo. Deviam aparecer com zero."
 6. "Passo por todas as paginas de vendas, e algumas nao estao em nenhuma."
 7. "Havia 1 unidade. Dois clientes compraram ao mesmo tempo, e os dois receberam o ok."
 8. "Abri um carrinho novo, e ele ja veio com os produtos de outra pessoa."
 9. "Mudei o preco, e o sistema continua mostrando o antigo ate alguem reiniciar."
10. "O arquivo de reposicao tinha 5 linhas, entraram 3, e a tela disse que deu tudo certo."
11. "Cinco clientes deviam receber lembrete. O ultimo da lista recebeu cinco."
12. "Desde a decima venda, nenhuma outra e registrada."

Datas sao gravadas em UTC, como "2026-03-10T01:30:00". A loja fica em Sao Paulo.
Em producao, varios processos usam o mesmo arquivo de banco.
"""
import sqlite3
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

FUSO = ZoneInfo("America/Sao_Paulo")
ESQUEMA = """
CREATE TABLE IF NOT EXISTS clientes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS telefones (cliente_id INTEGER NOT NULL, numero TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS produtos (id INTEGER PRIMARY KEY, centavos INTEGER NOT NULL, estoque INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS vendas (id INTEGER PRIMARY KEY, codigo TEXT NOT NULL UNIQUE,
    cliente_id INTEGER, centavos INTEGER NOT NULL, situacao TEXT NOT NULL, quando TEXT NOT NULL);
"""


class Carrinho:
    def __init__(self, itens=()):
        self.itens = list(itens)

    def adicionar(self, produto):
        self.itens.append(produto)


class Sistema:
    def __init__(self, caminho=":memory:"):
        self.db = sqlite3.connect(caminho, isolation_level=None, timeout=.05)   # cada comando se confirma
        self.db.executescript(ESQUEMA)

    def parcelas(self, centavos, vezes):
        """Lista de valores em centavos. Se nao der exato, as primeiras sao maiores em 1."""
        cada, sobra = divmod(centavos, vezes)
        return [cada + 1] * sobra + [cada] * (vezes - sobra)

    def registrar_venda(self, cliente_id, centavos, quando, situacao="paga"):
        """Venda de balcao tem cliente_id None. Devolve o codigo: V1, V2, V3..."""
        ultimo = self.db.execute("SELECT MAX(CAST(SUBSTR(codigo, 2) AS INTEGER)) FROM vendas").fetchone()[0]
        codigo = f"V{(ultimo or 0) + 1}"
        self.db.execute("INSERT INTO vendas (codigo, cliente_id, centavos, situacao, quando) VALUES (?, ?, ?, ?, ?)",
                        (codigo, cliente_id, centavos, situacao, quando))
        return codigo

    def vendas_por_dia(self):
        """{"2026-03-09": total em centavos}, pelo dia da loja."""
        total = {}
        for quando, centavos in self.db.execute("SELECT quando, centavos FROM vendas"):
            dia = datetime.fromisoformat(quando).replace(tzinfo=timezone.utc).astimezone(FUSO).date().isoformat()
            total[dia] = total.get(dia, 0) + centavos
        return total

    def clientes_sem_compra(self):
        return [n for n, in self.db.execute(
            """
            SELECT nome FROM clientes c
            WHERE NOT EXISTS (SELECT 1 FROM vendas v WHERE v.cliente_id = c.id) ORDER BY nome""")]

    def resumo(self):
        """[(nome, total pago em centavos, quantidade de telefones)] de todos os clientes, por nome."""
        return self.db.execute("""
            SELECT c.nome, COALESCE(SUM(v.centavos), 0),
                   (SELECT COUNT(DISTINCT t.numero) FROM telefones t WHERE t.cliente_id = c.id)
            FROM clientes c
            LEFT JOIN vendas v ON v.cliente_id = c.id AND v.situacao = 'paga'
            GROUP BY c.id ORDER BY c.nome""").fetchall()

    def pagina(self, n, marcador=None):
        """Ate n codigos, dos mais recentes aos mais antigos, e o marcador da proxima (None no fim)."""
        quando, id = marcador or (None, None)
        linhas = self.db.execute("""SELECT codigo, quando, id FROM vendas WHERE ? IS NULL OR (quando, id) < (?, ?)
                                    ORDER BY quando DESC, id DESC LIMIT ?""", (quando, quando, id, n)).fetchall()
        return [c for c, _, _ in linhas], linhas[-1][1:] if len(linhas) == n else None

    def comprar(self, produto, quantidade=1):
        """True se havia estoque e ele foi baixado."""
        r = self.db.execute("UPDATE produtos SET estoque = estoque - ? WHERE id = ? AND estoque >= ?",
                            (quantidade, produto, quantidade))      # confere e grava em um so comando
        return r.rowcount == 1

    def preco(self, produto):
        return self.db.execute("SELECT centavos FROM produtos WHERE id = ?", (produto,)).fetchone()[0]

    def mudar_preco(self, produto, centavos):
        self.db.execute("UPDATE produtos SET centavos = ? WHERE id = ?", (centavos, produto))

    def repor(self, linhas):
        """Linhas "produto;quantidade". Devolve (quantas entraram, [(numero da linha, texto) com erro])."""
        entraram, erros = 0, []
        for numero, linha in enumerate(linhas, 1):
            try:
                produto, quantidade = linha.split(";")
                r = self.db.execute("UPDATE produtos SET estoque = estoque + ? WHERE id = ?", (int(quantidade), produto))
                if r.rowcount != 1:
                    raise ValueError("produto inexistente")
                entraram += 1
            except ValueError:                       # so o esperado; o resto deve aparecer
                erros.append((numero, linha))
        return entraram, erros

    def lembretes(self, clientes, enviar):
        """Uma tarefa por cliente. Cada uma, ao ser executada, chama enviar(cliente)."""
        tarefas = []
        for cliente in clientes:
            tarefas.append(lambda cliente=cliente: enviar(cliente))
        return tarefas
