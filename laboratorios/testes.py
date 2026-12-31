"""Uso: python3 testes.py 3            testa a sua implementacao do lab 3
        python3 testes.py 3 --solucao  testa a solucao de referencia"""
import base64, hashlib, hmac, heapq, copy, importlib, itertools, json, math, os, random
import http.client, sqlite3, sys, tempfile, threading, time, tracemalloc, unittest
from datetime import date, timedelta
from urllib.parse import urlencode

import dados_lab10 as dados
import dados_lab16 as empresa
import dados_lab17 as cripto
import matriz

AQUI = os.path.dirname(os.path.abspath(__file__))
NOMES = {"1": "lab1_wal", "2": "lab2_mvcc", "3": "lab3_raft",
         "4": "lab4_autograd", "5": "lab5_auditoria", "6": "lab6_desempenho",
         "7": "lab7_loja", "8": "lab8_bilheteria",
         "9": "lab9_transformer", "10": "lab10_rag", "11": "lab11_api", "12": "lab12_migracao", "13": "lab13_eventos",
         "14": "lab14_defeitos", "15": "lab15_reembolso", "16": "lab16_caminhos",
         "17": "lab17_inventario", "18": "lab18_fluxos"}
M = None


class Queda(Exception):
    pass


class Disco:
    def __init__(self, rng):
        self.rng, self.duravel, self.buffer, self.ate_cair = rng, b"", b"", None

    def _passo(self):
        if self.ate_cair is not None:
            self.ate_cair -= 1
            if self.ate_cair <= 0:
                self.cair()
                raise Queda()

    def cair(self):
        resto = bytearray(self.buffer[:self.rng.randint(0, len(self.buffer))])
        if resto and self.rng.random() < .5:
            resto[self.rng.randrange(len(resto))] ^= 1 << self.rng.randrange(8)
        self.duravel, self.buffer, self.ate_cair = self.duravel + bytes(resto), b"", None

    def anexar(self, b):
        self.buffer += b
        self._passo()

    def sincronizar(self):
        self._passo()
        self.duravel, self.buffer = self.duravel + self.buffer, b""

    def ler(self):
        return self.duravel + self.buffer

    def truncar(self, n):
        self.duravel, self.buffer = self.ler()[:n], b""


class Lab1(unittest.TestCase):
    CH = ["a", "b", "c", "d"]

    def estado(self, kv):
        return {k: kv.get(k) for k in self.CH if kv.get(k) is not None}

    def test_basico(self):
        d = Disco(random.Random(0)); kv = M.KV(d)
        kv.aplicar({"a": "1", "b": "ç\n\0"}); kv.aplicar({"a": None})
        self.assertEqual(self.estado(M.KV(d)), {"b": "ç\n\0"})

    def test_duravel_ao_retornar(self):
        d = Disco(random.Random(0)); M.KV(d).aplicar({"a": "1"})
        d.buffer = b""
        self.assertEqual(M.KV(d).get("a"), "1")

    def test_quedas_repetidas(self):
        for semente in range(400):
            rng = random.Random(semente); d = Disco(rng); certo = {}
            for _ in range(8):
                kv = M.KV(d)
                self.assertEqual(self.estado(kv), certo, f"semente {semente}")
                d.ate_cair = rng.randint(1, 12); lote = {}
                try:
                    while True:
                        lote = {k: rng.choice([None, "x" * rng.randint(0, 30), str(rng.random())])
                                for k in rng.sample(self.CH, rng.randint(1, 4))}
                        kv.aplicar(lote); certo = self.juntar(certo, lote)
                except Queda:
                    pass
                visto = self.estado(M.KV(d))
                self.assertIn(visto, [certo, self.juntar(certo, lote)],
                              f"semente {semente}: lote parcial ou dado confirmado perdido")
                certo = visto

    @staticmethod
    def juntar(e, lote):
        return {k: v for k, v in {**e, **lote}.items() if v is not None}


class Lab2(unittest.TestCase):
    def test_fotografia(self):
        b = M.Banco({"x": 1}); t1, t2 = b.begin(), b.begin()
        t2.put("x", 2)
        self.assertEqual((t1.get("x"), t2.get("x")), (1, 2))
        t2.commit()
        self.assertEqual(t1.get("x"), 1); t1.commit()
        self.assertEqual(b.begin().get("x"), 2)

    def test_sem_conflito_falso(self):
        b = M.Banco({"x": 1, "y": 1, "z": 1}); ts = [b.begin() for _ in range(3)]
        for t, k in zip(ts, "xyz"):
            t.put(k, t.get(k) + 1)
        leitor = b.begin(); leitor.get("x"); leitor.get("y")
        for t in ts:
            t.commit()
        leitor.commit()

    def test_plantao(self):
        b = M.Banco({"ana": 1, "bia": 1}); t1, t2 = b.begin(), b.begin()
        for t, k in ((t1, "ana"), (t2, "bia")):
            if t.get("ana") + t.get("bia") == 2:
                t.put(k, 0)
        t1.commit()
        self.assertRaises(M.Conflito, t2.commit)

    def test_fantasma(self):
        b = M.Banco(); t1, t2 = b.begin(), b.begin()
        for i, t in enumerate((t1, t2)):
            if not t.prefixo("reserva/"):
                t.put(f"reserva/{i}", "sala 1")
        t1.commit()
        self.assertRaises(M.Conflito, t2.commit)

    def test_historias_aleatorias(self):
        for semente in range(1500):
            rng = random.Random(semente); ini = {"a1": 0, "a2": 0, "b1": 0}
            b = M.Banco(ini); vivas = {i: (b.begin(), []) for i in range(4)}; ok = []; n = 0
            while vivas:
                i = rng.choice(list(vivas)); t, h = vivas[i]; op = rng.random()
                if op < .35:
                    k = rng.choice(["a1", "a2", "b1", "b2"]); h.append(("get", k, t.get(k)))
                elif op < .5:
                    p = rng.choice("ab"); h.append(("prefixo", p, t.prefixo(p)))
                elif op < .75:
                    n += 1; k = rng.choice(["a1", "a2", "b1", "b2"]); t.put(k, n); h.append(("put", k, n))
                else:
                    del vivas[i]
                    try:
                        t.commit(); ok.append(h)
                    except M.Conflito:
                        pass
            fim = b.begin(); final = {**fim.prefixo("a"), **fim.prefixo("b")}
            self.assertTrue(any(self.serial(o, ini) == final for o in itertools.permutations(ok)),
                            f"semente {semente}: nenhuma ordem serial explica {ok}")

    @staticmethod
    def serial(ordem, ini):
        e = dict(ini)
        for h in ordem:
            for op, k, v in h:
                if op == "put":
                    e[k] = v
                elif op == "get" and e.get(k) != v:
                    return None
                elif op == "prefixo" and {c: x for c, x in e.items() if c.startswith(k)} != v:
                    return None
        return e


class Rede:
    def __init__(self, caso, semente, n=5):
        self.caso, self.semente, self.rng, self.n = caso, semente, random.Random(semente), n
        self.t = self.seq = 0; self.fila = []; self.lideres = {}; self.oficial = []
        self.disco = [{"termo": 0, "voto": None, "log": []} for _ in range(n)]
        self.nos = [None] * n; self.grupo = [0] * n; self.caos = True
        for i in range(n):
            self.subir(i)

    def subir(self, i):
        self.nos[i] = M.No(i, [j for j in range(self.n) if j != i], self.disco[i],
                           lambda q, m, i=i: self.enviar(i, q, m), random.Random(self.rng.random()))

    def enviar(self, de, para, m):
        r = self.rng
        for _ in range(2 if self.caos and r.random() < .1 else 1):
            if self.caos and r.random() < .1:
                continue
            atraso = r.randint(1, 40) if self.caos and r.random() < .1 else r.randint(1, 4)
            self.seq += 1
            heapq.heappush(self.fila, (self.t + atraso, self.seq, de, para, copy.deepcopy(m)))

    def passo(self):
        self.t += 1; r = self.rng
        if self.caos:
            if r.random() < .02:
                self.grupo = [r.randint(0, 1) for _ in range(self.n)] if r.random() < .6 else [0] * self.n
            if r.random() < .02:
                i = r.randrange(self.n)
                if self.nos[i]:
                    self.nos[i] = None; self.disco[i] = copy.deepcopy(self.disco[i])
                else:
                    self.subir(i)
        while self.fila and self.fila[0][0] <= self.t:
            _, _, de, para, m = heapq.heappop(self.fila)
            if self.nos[para] and self.grupo[de] == self.grupo[para]:
                self.nos[para].receber(de, m); self.conferir(para)
        for i, no in enumerate(self.nos):
            if no:
                no.tick(); self.conferir(i)

    def conferir(self, i):
        no = self.nos[i]; onde = f"semente {self.semente}, tick {self.t}, no {i}"
        if no.papel == "lider":
            dono = self.lideres.setdefault(self.disco[i]["termo"], i)
            self.caso.assertEqual(dono, i, f"dois lideres no mesmo termo ({onde})")
        a = no.aplicados
        if len(a) > len(self.oficial):
            self.caso.assertEqual(a[:len(self.oficial)], self.oficial, f"historico divergente ({onde})")
            self.oficial = list(a)
        else:
            self.caso.assertEqual(a, self.oficial[:len(a)], f"historico divergente ({onde})")

    def propor(self, c):
        return any([no.propor(c) for no in self.nos if no and no.papel == "lider"])


class Lab3(unittest.TestCase):
    def test_replica_sem_falhas(self):
        r = Rede(self, 1); r.caos = False
        for _ in range(150):
            r.passo()
        self.assertTrue(r.propor("x"), "nenhum lider eleito")
        for _ in range(60):
            r.passo()
        self.assertTrue(all(n.aplicados == ["x"] for n in r.nos))

    def test_voto_sobrevive_a_queda(self):
        env = []; disco = {"termo": 0, "voto": None, "log": []}
        novo = lambda: M.No(0, [1, 2], disco, lambda q, m: env.append((q, m)), random.Random(1))
        pedido = {"tipo": "pedir_voto", "termo": 1, "ult_indice": 0, "ult_termo": 0}
        novo().receber(1, dict(pedido)); novo().receber(2, dict(pedido))
        self.assertEqual([m["concedido"] for _, m in env if m["tipo"] == "voto"], [True, False])

    def test_nao_confirma_termo_antigo_por_contagem(self):
        """Figura 8 do artigo do Raft."""
        disco = {"termo": 2, "voto": None, "log": [(1, "a"), (2, "b")]}
        no = M.No(0, [1, 2, 3, 4], disco, lambda q, m: None, random.Random(1))
        while no.papel != "candidato":
            no.tick()
        T = disco["termo"]
        for q in (1, 2):
            no.receber(q, {"tipo": "voto", "termo": T, "concedido": True})
        self.assertEqual(no.papel, "lider")
        for q in (1, 2):
            no.receber(q, {"tipo": "anexado", "termo": T, "ok": True, "indice": 2})
        self.assertEqual(no.commit, 0, "entrada de termo antigo confirmada so por contagem")
        no.propor("c")
        for q in (1, 2):
            no.receber(q, {"tipo": "anexado", "termo": T, "ok": True, "indice": 3})
        self.assertEqual(no.aplicados, ["a", "b", "c"])

    def test_anexar_atrasado_nao_apaga(self):
        disco = {"termo": 1, "voto": None, "log": []}
        no = M.No(0, [1, 2], disco, lambda q, m: None, random.Random(1))
        m = {"tipo": "anexar", "termo": 1, "ant_indice": 0, "ant_termo": 0, "commit": 0}
        no.receber(1, {**m, "entradas": [(1, "a"), (1, "b")]})
        no.receber(1, {**m, "entradas": [(1, "a")]})
        self.assertEqual([tuple(e) for e in disco["log"]], [(1, "a"), (1, "b")])

    def test_ignora_voto_de_eleicao_anterior(self):
        disco = {"termo": 0, "voto": None, "log": []}
        no = M.No(0, [1, 2, 3, 4], disco, lambda q, m: None, random.Random(1))
        while no.papel != "candidato":
            no.tick()
        velho = disco["termo"]
        while disco["termo"] == velho:
            no.tick()
        for q in (1, 2, 3):
            no.receber(q, {"tipo": "voto", "termo": velho, "concedido": True})
        self.assertNotEqual(no.papel, "lider")

    def test_so_confirma_o_que_foi_conferido(self):
        """O fim do log local pode divergir do lider, mesmo com commit maior."""
        disco = {"termo": 1, "voto": None, "log": [(1, "a"), (1, "divergente")]}
        no = M.No(0, [1, 2], disco, lambda q, m: None, random.Random(1))
        no.receber(1, {"tipo": "anexar", "termo": 2, "ant_indice": 1, "ant_termo": 1,
                       "entradas": [], "commit": 2})
        self.assertEqual(no.aplicados, ["a"])

    def test_caos(self):
        progresso = 0
        for semente in range(120):
            r = Rede(self, semente)
            for t in range(700):
                r.passo()
                if t % 7 == 0:
                    r.propor(t)
            progresso += len(r.oficial)
            r.caos, r.grupo = False, [0] * r.n
            for i in range(r.n):
                if not r.nos[i]:
                    r.subir(i)
            for _ in range(200):
                r.passo()
            self.assertTrue(r.propor("fim"), f"semente {semente}: sem lider depois do caos")
            for _ in range(200):
                r.passo()
            self.assertTrue(all("fim" in n.aplicados for n in r.nos), f"semente {semente}: nao convergiu")
        self.assertGreater(progresso, 120 * 5, "quase nada foi confirmado durante o caos")


class Lab4(unittest.TestCase):
    def test_no_reutilizado(self):
        x = M.Valor(3); y = x * x + x; y.backward()
        self.assertAlmostEqual(x.grad, 7)
        a = M.Valor(2); b = a * 3; c = b + b * b; c.backward()
        self.assertAlmostEqual(a.grad, 39)

    def test_numeros_dos_dois_lados(self):
        x = M.Valor(2); y = 1 - x * 3 + 2 * x ** 3 - x; y.backward()
        self.assertAlmostEqual(y.dado, 9); self.assertAlmostEqual(x.grad, 20)

    def test_contra_derivada_numerica(self):
        for s in range(200):
            def f(vs, s=s):
                r = random.Random(s); p = list(vs)
                for _ in range(12):
                    a, b = r.choice(p), r.choice(p)
                    p.append(r.choice([lambda: a + b, lambda: a * b * .5, lambda: a - b,
                                       lambda: a.tanh(), lambda: (a * .1).tanh().exp()])().tanh())
                return p[-1] + p[-2] * p[-3]
            r = random.Random(-s - 1); x = [r.uniform(-1, 1) for _ in range(3)]
            vs = [M.Valor(v) for v in x]; f(vs).backward()
            for i in range(3):
                h = 1e-5; m = [list(x), list(x)]; m[0][i] += h; m[1][i] -= h
                num = (f([M.Valor(v) for v in m[0]]).dado - f([M.Valor(v) for v in m[1]]).dado) / (2 * h)
                self.assertAlmostEqual(vs[i].grad, num, places=5, msg=f"semente {s}")

    def test_grafo_profundo(self):
        x = M.Valor(1); y = x
        for _ in range(20000):
            y = y + 1
        y.backward(); self.assertEqual(x.grad, 1)

    def test_aprende_xor(self):
        r = random.Random(3); w = [M.Valor(r.uniform(-1, 1)) for _ in range(17)]
        def rede(a, b):
            h = [(w[3 * i] * a + w[3 * i + 1] * b + w[3 * i + 2]).tanh() for i in range(4)]
            return sum((h[i] * w[12 + i] for i in range(4)), w[16]).tanh()
        D = [(-1, -1, -1), (-1, 1, 1), (1, -1, 1), (1, 1, -1)]
        for _ in range(600):
            e = sum(((rede(a, b) - y) ** 2 for a, b, y in D), M.Valor(0)); e.backward()
            for p in w:
                p.dado -= .1 * p.grad
        self.assertLess(e.dado, .05)


def token(corpo, segredo=b"s", alg="HS256", assinar=True):
    e = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
    m = e(json.dumps({"alg": alg}).encode()) + "." + e(json.dumps(corpo).encode())
    return m + "." + (e(hmac.new(segredo, m.encode(), hashlib.sha256).digest()) if assinar else "")


class Lab5(unittest.TestCase):
    def test_arquivo(self):
        with tempfile.TemporaryDirectory() as d:
            base = os.path.join(d, "dados"); fora = os.path.join(d, "dados-secretos")
            os.makedirs(os.path.join(base, "sub")); os.mkdir(fora)
            for p, c in ((os.path.join(base, "sub", "ok"), "ok"), (os.path.join(fora, "s"), "segredo")):
                with open(p, "w") as f:
                    f.write(c)
            os.symlink(os.path.join(fora, "s"), os.path.join(base, "link"))
            self.assertEqual(M.ler_arquivo(base, "sub/../sub/ok"), "ok")
            for n in ("../dados-secretos/s", "link", os.path.join(fora, "s")):
                with self.subTest(nome=os.path.basename(n)), self.assertRaises(PermissionError):
                    M.ler_arquivo(base, n)

    def test_webhook(self):
        self.assertEqual(M.destino_webhook("https://ok.com/x", lambda h: ["93.184.216.34"]), "93.184.216.34")
        for ips in (["10.0.0.5"], ["93.184.216.34", "192.168.0.1"], ["::1"], ["::ffff:169.254.169.254"],
                    ["0.0.0.0"], ["fd00::1"], []):
            with self.subTest(ips=ips), self.assertRaises(PermissionError):
                M.destino_webhook("https://interno.com/", lambda h: ips)
        with self.assertRaises(PermissionError):
            M.destino_webhook("file://ok.com/etc", lambda h: ["93.184.216.34"])
        troca = iter([["93.184.216.34"], ["127.0.0.1"], ["127.0.0.1"], ["127.0.0.1"]])
        try:
            self.assertEqual(M.destino_webhook("https://x.com/", lambda h: next(troca)), "93.184.216.34")
        except PermissionError:
            pass

    def test_token(self):
        self.assertEqual(M.verificar_token(token({"u": 1, "exp": 10}), b"s", 5)["u"], 1)
        ruins = {"sem assinatura": token({"u": 1, "exp": 10}, alg="none", assinar=False),
                 "outro algoritmo": token({"u": 1, "exp": 10}, alg="HS999"),
                 "outra chave": token({"u": 1, "exp": 10}, b"x"), "expirado": token({"u": 1, "exp": 4}),
                 "sem validade": token({"u": 1}), "lixo": "abc"}
        for nome, t in ruins.items():
            with self.subTest(nome), self.assertRaises(PermissionError):
                M.verificar_token(t, b"s", 5)

    def test_exportacao(self):
        db = {"exportacoes": {7: {"dono": 1, "cliente": "A", "conteudo": "c"}}}
        u = lambda i, c, p: {"id": i, "cliente": c, "papel": p}
        for q in (u(1, "A", "comum"), u(2, "A", "gestor")):
            self.assertEqual(M.baixar_exportacao(db, q, 7), "c")
        for q, i in ((u(2, "A", "comum"), 7), (u(3, "B", "gestor"), 7), (u(1, "A", "comum"), 8)):
            with self.subTest(usuario=q, id=i), self.assertRaises(PermissionError):
                M.baixar_exportacao(db, q, i)

    def test_cupom(self):
        class Loja:
            def __init__(s, n): s.n, s.durante = n, None
            def ler(s, c):
                v = s.n
                if s.durante:
                    f, s.durante = s.durante, None; f()
                return v
            def gravar(s, c, n): s.n = n
            def trocar_se(s, c, a, b):
                if s.n != a: return False
                s.n = b; return True
        for usos in (1, 2):
            l = Loja(usos); r = []; l.durante = lambda: r.append(M.resgatar_cupom(l, "X"))
            r.append(M.resgatar_cupom(l, "X"))
            self.assertEqual((sum(r), l.n), (min(usos, 2), usos - min(usos, 2)))


class Lab6(unittest.TestCase):
    @staticmethod
    def gerar(n, usuarios, s=0):
        r = random.Random(s); t = 0
        for _ in range(n):
            t += r.choice([0, 0, 1, 1, 7]); yield r.randrange(usuarios), t

    def test_igual_a_lenta(self):
        for s in range(150):
            ev = list(self.gerar(60, 3, s)); self.assertEqual(M.rajadas(iter(ev)), M.lenta(ev))

    def test_velocidade(self):
        ev = list(self.gerar(2500, 50))
        tempo = lambda f: min(self.medir(f, ev) for _ in range(3))
        ganho = tempo(M.lenta) / tempo(M.rajadas)
        print(f"\n  ganho: {ganho:.0f} vezes")
        self.assertGreater(ganho, 80)

    @staticmethod
    def medir(f, ev):
        i = time.perf_counter(); f(ev); return time.perf_counter() - i

    def test_memoria(self):
        tracemalloc.start(); M.rajadas(self.gerar(200_000, 50)); pico = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop(); self.assertLess(pico, 1_000_000, "guarda eventos demais")


class Lab7(unittest.TestCase):
    def setUp(self):
        self.s = M.criar(0); threading.Thread(target=self.s.serve_forever, daemon=True).start()

    def tearDown(self):
        self.s.shutdown(); self.s.server_close()

    def pedir(self, metodo, caminho, cookie="", **campos):
        c = http.client.HTTPConnection("127.0.0.1", self.s.server_address[1], timeout=5)
        c.request(metodo, caminho, urlencode(campos) if campos else None, {"Cookie": cookie})
        r = c.getresponse(); corpo = r.read().decode(); c.close()
        return r.status, corpo, (r.getheader("Set-Cookie") or "").split(";")[0]

    def entrar(self, nome):
        status, _, cookie = self.pedir("POST", "/entrar", nome=nome, senha=nome + "123")
        self.assertEqual(status, 303); return cookie

    def test_uso_legitimo(self):
        ana = self.entrar("ana")
        self.assertIn("Fatura da Ana", self.pedir("GET", "/fatura?id=1", ana)[1])
        self.assertIn("caneca", self.pedir("GET", "/buscar?q=cane")[1])
        self.assertEqual(self.pedir("POST", "/recados", ana, texto="oi")[0], 303)
        self.assertIn("ana: oi", self.pedir("GET", "/recados", ana)[1])
        self.assertIn("bia", self.pedir("GET", "/admin", self.entrar("chefe"))[1])

    def test_fatura_de_outra_pessoa(self):
        self.assertNotIn("Fatura da Bia", self.pedir("GET", "/fatura?id=2", self.entrar("ana"))[1])

    def test_admin_por_cliente(self):
        self.assertNotIn("bia", self.pedir("GET", "/admin", self.entrar("ana"))[1])

    def test_busca_nao_vira_comando(self):
        self.assertNotIn("prototipo", self.pedir("GET", "/buscar?" + urlencode({"q": "' OR 1=1 --"}))[1])
        self.assertEqual(self.pedir("GET", "/buscar?q=%27")[0], 200)

    def test_recado_nao_vira_html(self):
        ana = self.entrar("ana"); self.pedir("POST", "/recados", ana, texto="<b>marca</b>")
        self.assertNotIn("<b>marca", self.pedir("GET", "/recados", ana)[1])

    def test_sessao_nao_se_adivinha(self):
        self.entrar("chefe"); self.assertEqual(self.pedir("GET", "/admin", "sessao=chefe")[0], 401)
        self.assertNotEqual(self.entrar("ana"), self.entrar("ana"))

    def test_login_nao_revela_contas(self):
        self.assertEqual(self.pedir("POST", "/entrar", nome="ana", senha="x")[:2],
                         self.pedir("POST", "/entrar", nome="ninguem", senha="x")[:2])


class QuedaTotal(BaseException):
    """Nao herda de Exception para que um except generico nao a esconda."""


class Banco8:
    def __init__(self, rng):
        self.rng, self.estado, self.dentro, self.caos = rng, {}, False, 0

    def transacao(self, f):
        assert not self.dentro, "transacao dentro de transacao"
        if self.rng.random() < self.caos:
            raise QuedaTotal()
        self.dentro = True
        try:
            if self.caos and self.rng.random() < .1:
                f(copy.deepcopy(self.estado))      # conflito: descarta e repete
            novo = copy.deepcopy(self.estado); r = copy.deepcopy(f(novo))
        finally:
            self.dentro = False
        self.estado = novo
        if self.rng.random() < self.caos:
            raise QuedaTotal()
        return r


class Provedor8:
    def __init__(self, rng, banco):
        self.rng, self.banco, self.caos, self.recusa = rng, banco, 0, 0
        self.cobrado, self.estornado, self.atrasados, self.durante, self.modo = {}, set(), [], None, None

    def _chamar(self, efeito, muda=True):
        assert not self.banco.dentro, "provedor chamado dentro de uma transacao"
        if self.durante:
            g, self.durante = self.durante, None; g()
        modo = self.modo or ("ok" if self.rng.random() >= self.caos else
                             self.rng.choice(["perdido", "executado", "atrasado"]))
        self.modo = None
        if modo in ("ok", "executado"):
            r = efeito()
            if modo == "ok":
                return r
        elif modo == "atrasado" and muda:
            self.atrasados.append(efeito)
        raise M.TempoEsgotado()

    def cobrar(self, chave, valor):
        def efeito():
            if chave not in self.cobrado:
                self.cobrado[chave] = (valor, "recusado" if self.rng.random() < self.recusa else "aprovado")
            assert self.cobrado[chave][0] == valor, "mesma chave com outro valor"
            return self.cobrado[chave][1]
        return self._chamar(efeito)

    def consultar(self, chave):
        return self._chamar(lambda: self.cobrado.get(chave, (0, None))[1], False)

    def estornar(self, chave):
        def efeito():
            assert self.cobrado.get(chave, (0, ""))[1] == "aprovado", "estorno sem cobranca"
            self.estornado.add(chave)
        return self._chamar(efeito)

    def entregar(self):
        fila, self.atrasados = self.atrasados, []
        for e in fila:
            e()

    def retido(self):
        return sorted(v for c, (v, s) in self.cobrado.items() if s == "aprovado" and c not in self.estornado)


class Lab8(unittest.TestCase):
    def novo(self, semente=0):
        self.rng = random.Random(semente); self.agora = 0
        self.b = Banco8(self.rng); self.p = Provedor8(self.rng, self.b)
        return self.bilheteria()

    def bilheteria(self):
        return M.Bilheteria(self.b, self.p, lambda: self.agora)

    def test_caminho_feliz(self):
        x = self.novo()
        self.assertEqual(x.situacao("p"), "inexistente")
        self.assertTrue(x.reservar("p", ["A1", "A2"])); self.assertTrue(x.reservar("p", ["A1", "A2"]))
        self.assertEqual(x.situacao("p"), "reservado")
        self.assertEqual(x.pagar("p"), "confirmado"); self.assertEqual(x.pagar("p"), "confirmado")
        self.assertEqual(self.p.retido(), [200])
        self.assertEqual(x.cancelar("p"), "cancelado"); self.assertEqual(self.p.retido(), [])
        self.assertTrue(x.reservar("q", ["A1"]))

    def test_tudo_ou_nada(self):
        x = self.novo(); x.reservar("p", ["A2"])
        self.assertFalse(x.reservar("q", ["A1", "A2"])); self.assertTrue(x.reservar("r", ["A1"]))

    def test_validade(self):
        x = self.novo(); x.reservar("p", ["A1"]); self.agora = 599
        self.assertFalse(x.reservar("q", ["A1"])); self.agora = 600
        self.assertEqual(x.situacao("p"), "expirado"); self.assertTrue(x.reservar("q", ["A1"]))
        self.assertEqual(x.pagar("p"), "expirado"); self.assertEqual(self.p.cobrado, {})

    def test_recusado_libera(self):
        x = self.novo(); self.p.recusa = 1; x.reservar("p", ["A1"])
        self.assertEqual(x.pagar("p"), "recusado"); self.assertTrue(x.reservar("q", ["A1"]))

    def test_validade_vence_durante_o_pagamento(self):
        x, y = self.novo(), self.bilheteria(); x.reservar("p", ["A1"]); r = []
        def outro():
            self.agora = 10_000; r.append(y.reservar("q", ["A1"]))
        self.p.durante = outro; s = x.pagar("p")
        self.assertFalse(r[0] and s == "confirmado", "assento vendido duas vezes")
        for _ in range(3):
            x.recuperar()
        self.assertEqual(len(self.p.retido()), x.situacao("p") == "confirmado")

    def test_cobranca_que_chega_depois(self):
        x = self.novo(); x.reservar("p", ["A1"]); self.p.modo = "atrasado"
        self.assertEqual(x.pagar("p"), "pendente")
        x.recuperar(); self.p.entregar(); x.recuperar()
        self.assertEqual(len(self.p.retido()), x.situacao("p") == "confirmado", "cobrou sem entregar")

    def test_clique_duplo(self):
        x, y = self.novo(), self.bilheteria(); x.reservar("p", ["A1"])
        self.p.durante = lambda: y.pagar("p")
        self.assertEqual(x.pagar("p"), "confirmado"); self.assertEqual(self.p.retido(), [100])

    def test_resposta_antiga_nao_desfaz_cancelamento(self):
        x, y = self.novo(), self.bilheteria(); x.reservar("p", ["A1"])
        self.p.durante = lambda: (y.pagar("p"), y.cancelar("p"))
        x.pagar("p")
        for _ in range(2):
            x.recuperar()
        self.assertEqual(len(self.p.retido()), x.situacao("p") == "confirmado", "confirmado sem pagamento")

    def test_caos(self):
        for semente in range(400):
            with self.subTest(semente=semente):
                self.caos(semente)

    def caos(self, semente):
        x = self.novo(semente); rng = self.rng
        self.b.caos, self.p.caos, self.p.recusa = .04, .35, .2
        pedidos = {f"p{i}": rng.sample("ABCD", rng.randint(1, 2)) for i in range(8)}
        prometido = {}                                 # o que ja foi dito ao cliente
        for _ in range(60):
            p = rng.choice(list(pedidos)); acao = rng.choice(["reservar", "pagar", "pagar", "cancelar", "recuperar"])
            self.agora += rng.choice([0, 1, 30, 400])
            if rng.random() < .2:
                self.p.entregar()
            if acao == "cancelar":
                if rng.random() < .6:
                    continue
                prometido.pop(p, None)
            try:
                if acao == "reservar":
                    x.reservar(p, pedidos[p])
                elif acao == "recuperar":
                    x.recuperar()
                else:
                    r = getattr(x, acao)(p)
                    if acao == "pagar" and r == "confirmado":
                        prometido[p] = r
            except QuedaTotal:
                x = self.bilheteria()
            self.conferir(pedidos, prometido)
        self.b.caos = self.p.caos = 0; x = self.bilheteria()
        for _ in range(3):
            self.p.entregar(); x.recuperar()
        self.conferir(pedidos, prometido)
        for p in pedidos:
            s = x.situacao(p); self.assertNotEqual(s, "pendente")
            pago = self.p.cobrado.get(p, (0, ""))[1] == "aprovado" and p not in self.p.estornado
            self.assertEqual(pago, s == "confirmado", f"{p}: {s}, pago={pago}")
        self.assertEqual(len(self.p.retido()), sum(x.situacao(p) == "confirmado" for p in pedidos))

    def conferir(self, pedidos, prometido):
        caos, self.b.caos = self.b.caos, 0; estado = self.rng.getstate(); x = self.bilheteria()
        ok = [p for p in pedidos if x.situacao(p) == "confirmado"]
        self.b.caos = caos; self.rng.setstate(estado)
        vendidos = [a for p in ok for a in pedidos[p]]
        self.assertEqual(len(vendidos), len(set(vendidos)), "assento vendido duas vezes")
        for p in prometido:
            self.assertIn(p, ok, "confirmacao voltou atras")


class Lab9(unittest.TestCase):
    V, META = 6, 4

    def modelo(self, camadas=2, maximo=10, semente=3):
        return M.Modelo(self.V, 8, 2, camadas, maximo, random.Random(semente))

    def quase(self, a, b, tol=1e-6):
        self.assertEqual(len(a), len(b))
        for x, y in zip(a, b):
            self.assertAlmostEqual(x, y, delta=tol)

    def test_atencao_a_mao(self):
        x = matriz.M([[1.0, 0.0], [0.0, 1.0]]); r = M.atencao_cabeca(x, x, x).d
        e = math.exp(1 / math.sqrt(2)); self.quase(r[0], [1, 0]); self.quase(r[1], [1 / (1 + e), e / (1 + e)])

    def test_forma_e_parametros(self):
        m = self.modelo(camadas=2); self.assertEqual(m([1, 2, 3]).forma, (3, self.V))
        n = sum(p.forma[0] * p.forma[1] for p in m.parametros())
        self.assertEqual(n, 2 * self.V * 8 + 10 * 8 + 2 * (12 * 8 * 8), "faltam ou sobram parametros")

    def test_nao_ve_o_futuro(self):
        m = self.modelo(); a, b = m([1, 2, 3, 4]).d, m([1, 2, 5, 0]).d
        for i in range(2):
            self.quase(a[i], b[i], 1e-9)
        self.assertNotEqual(a[2], b[2])

    def test_ordem_importa(self):
        m = self.modelo(); a, b = m([1, 2, 3]).d[-1], m([2, 1, 3]).d[-1]
        self.assertGreater(max(abs(x - y) for x, y in zip(a, b)), 1e-6)

    def test_perda_inicial(self):
        r = random.Random(0); m = self.modelo(); ps = []
        for _ in range(30):
            s = [r.randrange(self.V) for _ in range(9)]; ps.append(matriz.entropia(m(s[:-1]), s[1:]).d[0][0])
        self.assertAlmostEqual(sum(ps) / 30, math.log(self.V), delta=.25)

    def test_gradiente_chega_a_todos(self):
        m = self.modelo(maximo=6); s = [0, 1, 2, 3, 4, 5]
        f = lambda: matriz.entropia(m(s), [1, 2, 3, 4, 5, 0])
        f().voltar(); r = random.Random(0)
        for n, p in enumerate(m.parametros()):
            i, j = r.randrange(p.forma[0]), r.randrange(p.forma[1]); g, v = p.g[i][j], p.d[i][j]
            p.d[i][j] = v + 1e-5; mais = f().d[0][0]; p.d[i][j] = v - 1e-5; menos = f().d[0][0]; p.d[i][j] = v
            self.assertAlmostEqual(g, (mais - menos) / 2e-5, delta=1e-6)
            self.assertTrue(any(any(l) for l in p.g), f"parametro {n} nao recebe gradiente")

    def test_cache_igual_e_mais_barato(self):
        m = self.modelo(maximo=40); r = random.Random(1); s = [r.randrange(self.V) for _ in range(40)]
        inicio = matriz.M.contas; inteira = m(s).d; completa = matriz.M.contas - inicio
        cache = None
        for i, tk in enumerate(s):
            inicio = matriz.M.contas; notas, cache = m.passo(tk, cache); ultimo = matriz.M.contas - inicio
            self.quase(notas, inteira[i])
        self.assertLess(ultimo, completa / 15, "recalcula o que ja estava no cache")

    def test_cache_pode_ramificar(self):
        m = self.modelo(); _, c = m.passo(1, None); a, _ = m.passo(2, c); m.passo(5, c)
        self.quase(m.passo(2, c)[0], a)

    def test_aprende_a_repetir(self):
        r = random.Random(1); n = self.META; m = M.Modelo(self.V, 16, 2, 1, 2 * n, r)
        def exemplo():
            p = [r.randrange(self.V) for _ in range(n)]; s = p + p
            return s[:-1], [None] * (n - 1) + s[n:]
        h = M.treinar(m, exemplo, 150)
        print("\n  perda:", " ".join(f"{x:.2f}" for x in h[::25] + h[-1:]))
        self.assertEqual(len(h), 150); self.assertLess(h[-1], .15)
        casos = [[r.randrange(self.V) for _ in range(n)] for _ in range(50)]
        self.assertGreaterEqual(sum(M.gerar(m, p, n) == p + p for p in casos), 48)


class Lab10(unittest.TestCase):
    # Nao ajuste a busca olhando estas perguntas: use as de dados_lab10.py.
    CASOS = [("gastos com almoco em viagem quanto cobre", "viagem", "Limites"),
             ("perdi meu computador", "incidentes", "Notebook perdido"),
             ("nf-204 como resolver", "notas", "NF-204"), ("NF-310", "notas", "NF-310"),
             ("deu NF-318 e agora", "notas", "NF-318"), ("nota rejeitada com NF-402", "notas", "NF-402"),
             ("o que significa NF-407", "notas", "NF-407"), ("codigo NF-205 na tela", "notas", "NF-205"),
             ("a empresa paga minha faculdade ate quanto", "curso", "Limites"),
             ("posso pedir demissao depois de fazer o curso", "curso", "Permanencia"),
             ("meu pai morreu tenho direito a folga", "licencas", "Luto"),
             ("quem esta gravida fica quantos dias afastada", "licencas", "Maternidade"),
             ("trabalhar em home-office fora do pais", "remoto", "Exterior"),
             ("posso incluir minha esposa no convenio", "saude", "Dependentes"),
             ("quanto pago por consulta", "saude", "Coparticipacao"),
             ("ganhei um brinde de fornecedor posso aceitar", "compras", "Presentes"),
             ("quantos orcamentos preciso para comprar", "compras", "Cotacoes"),
             ("recebi um email estranho", "incidentes", "Mensagem suspeita"),
             ("tamanho minimo da senha", "senhas", "Regras"),
             ("posso separar as ferias em partes", "ferias", "Divisao"),
             ("recibo a mao vale para reembolso", "viagem", "Comprovantes"),
             ("preciso de autenticador no celular", "senhas", "Segundo fator")]

    def buscar(self, b, p, grupos=("todos",), k=3):
        return [(t["doc"], t["secao"]) for t in b.buscar(p, set(grupos), k)]

    def test_dividir(self):
        d = {x["id"]: x for x in dados.DOCUMENTOS}["viagem"]; ts = M.dividir(d)
        self.assertEqual([t["secao"] for t in ts], ["Prazo", "Limites", "Comprovantes"])
        self.assertIn("30 dias corridos", ts[0]["texto"])
        self.assertIn("Reembolso de viagem", ts[0]["texto"], "sozinho, o trecho nao diz prazo de que")
        self.assertNotIn("450", ts[0]["texto"])

    def test_acha_o_trecho_certo(self):
        b = M.Buscador(dados.DOCUMENTOS, dados.vetorizar)
        faltou = [p for p, *c in self.CASOS if tuple(c) not in self.buscar(b, p)]
        print(f"\n  achou {len(self.CASOS) - len(faltou)} de {len(self.CASOS)}")
        self.assertLessEqual(len(faltou), 1, faltou)

    def test_permissao(self):
        b = M.Buscador(dados.DOCUMENTOS, dados.vetorizar); donos = {d["id"]: d["grupos"] for d in dados.DOCUMENTOS}
        perguntas = [p for p, *_ in self.CASOS] + ["quanto ganha um gerente", "projeto ipe compra da concorrente"]
        for p in perguntas:
            for g in ({"todos"}, {"todos", "rh"}, {"todos", "diretoria"}, set()):
                r = self.buscar(b, p, g, 50); self.assertTrue(all(donos[d] & g for d, _ in r), (p, g))
        self.assertEqual(self.buscar(b, "quanto ganha um gerente", {"todos", "rh"})[0], ("salarios", "Gerente"))
        self.assertEqual(len(b.buscar("prazo de reembolso", {"todos"}, 2)), 2)

    def test_documento_antigo_nao_aparece(self):
        b = M.Buscador(dados.DOCUMENTOS, dados.vetorizar)
        self.assertNotIn("viagem-2023", [d for d, _ in self.buscar(b, "prazo reembolso viagem limites", k=50)])

    def test_medidas(self):
        r, c = [["a", "b"], ["x", "y"], ["m", "n", "o"], []], ["a", "y", "z", "q"]
        self.assertEqual((M.revocacao(r, c, 1), M.revocacao(r, c, 2)), (.25, .5))
        self.assertAlmostEqual(M.posicao_reciproca(r, c), 1.5 / 4)

    def test_estatistica(self):
        f = lambda a, b, ig=80: M.teste_pareado([True] * (a + ig) + [False] * b, [False] * a + [True] * (b + ig))
        self.assertAlmostEqual(f(6, 10), .4545, places=3); self.assertAlmostEqual(f(2, 14), .0042, places=3)
        self.assertAlmostEqual(f(14, 2), f(2, 14)); self.assertEqual(f(0, 0), 1); self.assertEqual(f(3, 3), 1)

    def test_juiz(self):
        self.assertEqual(M.validar_juiz([True] * 10, [True] * 9 + [False]), (1, 0))
        self.assertEqual(M.validar_juiz([True, False, False, False], [True, True, False, False]), (.5, 1))
        self.assertEqual(M.validar_juiz([False], [False]), (None, 1))


class Lab11(unittest.TestCase):
    PROVA = "um-segredo-longo-sorteado-pelo-aplicativo-cliente"
    RETORNO = "https://agenda.exemplo.com/retorno"

    def setUp(self):
        self.correio = {}; self.s = M.criar(0, self.correio.__setitem__)
        threading.Thread(target=self.s.serve_forever, args=(.02,), daemon=True).start()

    def tearDown(self):
        self.s.shutdown(); self.s.server_close()

    def pedir(self, metodo, caminho, token="", **corpo):
        c = http.client.HTTPConnection("127.0.0.1", self.s.server_address[1], timeout=5)
        c.request(metodo, caminho, json.dumps(corpo) if corpo else None, {"Authorization": "Bearer " + token})
        r = c.getresponse(); d = json.loads(r.read()); c.close(); self.local = r.getheader("Location")
        return r.status, d

    def entrar(self, nome):
        s, d = self.pedir("POST", "/login", nome=nome, senha=nome + "123"); self.assertEqual(s, 200); return d["token"]

    def autorizar(self, escopo="ler", retorno=RETORNO, desafio=True, cliente="agenda"):
        d = base64.urlsafe_b64encode(hashlib.sha256(self.PROVA.encode()).digest()).rstrip(b"=").decode()
        q = {"client_id": cliente, "redirect_uri": retorno, "escopo": escopo, "state": "xyz"}
        s, _ = self.pedir("GET", "/autorizar?" + urlencode({**q, **({"code_challenge": d} if desafio else {})}),
                          self.entrar("ana"))
        return self.local.split("code=")[1].split("&")[0] if s == 302 else None

    def trocar(self, code, **mais):
        c = {"client_id": "agenda", "redirect_uri": self.RETORNO, "code": code, "code_verifier": self.PROVA, **mais}
        s, d = self.pedir("POST", "/token", **{k: v for k, v in c.items() if v}); return s, d.get("token", "")

    def test_uso_legitimo(self):
        ana = self.entrar("ana")
        self.assertEqual(self.pedir("PATCH", "/eu", ana, apelido="Aninha")[0], 200)
        self.assertEqual(self.pedir("GET", "/eu", ana)[1]["apelido"], "Aninha")
        self.assertEqual(self.pedir("GET", "/usuarios/ana", self.entrar("bia"))[1]["apelido"], "Aninha")
        self.assertEqual(self.pedir("GET", "/v2/pedidos/1", ana)[1]["itens"], "caneca")
        for a in ("dados.csv", "mudou.csv"):
            s, d = self.pedir("POST", "/importar", ana, url="http://arquivos.exemplo.com/" + a)
            self.assertEqual((s, d.get("conteudo")), (200, "a,b\n1,2"))
        self.assertEqual(self.pedir("GET", "/admin/usuarios", self.entrar("chefe"))[1], ["ana", "bia", "chefe"])
        s, t = self.trocar(self.autorizar()); self.assertEqual(s, 200)
        self.assertEqual(self.pedir("GET", "/eu", t)[1]["nome"], "ana")

    def test_campo_a_mais_nao_muda_papel(self):
        ana = self.entrar("ana"); self.pedir("PATCH", "/eu", ana, apelido="x", papel="admin")
        self.assertEqual(self.pedir("GET", "/eu", ana)[1]["papel"], "cliente")
        self.assertEqual(self.pedir("GET", "/admin/usuarios", ana)[0], 403)

    def test_perfil_publico_so_mostra_o_publico(self):
        self.assertEqual(set(self.pedir("GET", "/usuarios/bia", self.entrar("ana"))[1]), {"nome", "apelido"})

    def test_versao_antiga_nao_e_atalho(self):
        self.assertNotIn("presente", str(self.pedir("GET", "/v1/pedidos/2", self.entrar("ana"))))

    def test_importacao_nao_alcanca_a_rede_interna(self):
        ana = self.entrar("ana")
        for u in ("http://169.254.169.254/credenciais", "http://interno.exemplo.com/", "http://10.0.0.5/",
                  "http://arquivos.exemplo.com/atalho", "http://[::ffff:169.254.169.254]/credenciais",
                  "http://127.0.0.1/", "file:///etc/hosts"):
            with self.subTest(url=u):
                s, d = self.pedir("POST", "/importar", ana, url=u); self.assertEqual(s, 400)
                self.assertNotIn("conteudo", d)

    def test_codigo_nao_se_descobre_tentando(self):
        self.pedir("POST", "/recuperar", nome="bia"); certo = self.correio["bia"]
        for i in range(20):
            self.pedir("POST", "/recuperar/confirmar", nome="bia", codigo=f"{(int(certo) + 1 + i) % 10000:04d}", nova="x")
        self.assertEqual(self.pedir("POST", "/recuperar/confirmar", nome="bia", codigo=certo, nova="x")[0], 400)
        self.pedir("POST", "/recuperar", nome="bia")
        self.assertEqual(self.pedir("POST", "/recuperar/confirmar", nome="bia", codigo=self.correio["bia"], nova="n")[0], 200)
        self.assertEqual(self.pedir("POST", "/login", nome="bia", senha="n")[0], 200)

    def test_token_respeita_o_escopo(self):
        _, t = self.trocar(self.autorizar("ler"))
        self.assertEqual(self.pedir("PATCH", "/eu", t, apelido="invadida")[0], 403)
        self.assertNotEqual(self.pedir("GET", "/autorizar?" + urlencode({"client_id": "agenda", "redirect_uri": self.RETORNO,
                            "escopo": "escrever", "code_challenge": "x"}), t)[0], 302)

    def test_retorno_exato(self):
        for r in ("https://agenda.exemplo.com.outro.example/retorno", "https://agenda.exemplo.com/outra",
                  "https://agenda.exemplo.com@outro.example/"):
            with self.subTest(retorno=r):
                self.assertIsNone(self.autorizar(retorno=r))

    def test_code_vale_uma_vez(self):
        c = self.autorizar(); self.assertEqual(self.trocar(c)[0], 200); self.assertEqual(self.trocar(c)[0], 400)

    def test_code_de_outro_cliente(self):
        self.assertEqual(self.trocar(self.autorizar(), client_id="loja")[0], 400)

    def test_prova_obrigatoria(self):
        self.assertEqual(self.trocar(self.autorizar(), code_verifier=None)[0], 400)
        self.assertEqual(self.trocar(self.autorizar(), code_verifier="errada")[0], 400)
        c = self.autorizar(desafio=False)
        if c:
            self.assertEqual(self.trocar(c, code_verifier=None)[0], 400)


class Legado12:
    def __init__(self, rng, n=12):
        self.rng, self.dados, self.versao, self.log = rng, {}, {}, []
        self.congelado, self.repete, self.apos_pagina, self.lidas = False, 0, None, 0
        for i in range(1, n + 1):
            self.dados[i], self.versao[i] = f"nome {i}", 1

    def escrever(self, id, dados):
        if self.congelado or (dados is None and id not in self.dados):
            return
        self.versao[id] = self.versao.get(id, 0) + 1
        self.dados.pop(id, None)
        if dados is not None:
            self.dados[id] = dados
        self.log.append((len(self.log) + 1, id, self.versao[id], dados))

    def pagina(self, depois, n):
        r = [(i, self.versao[i], self.dados[i]) for i in sorted(self.dados) if i > depois][:n]
        self.lidas += 1
        if self.apos_pagina:
            f, self.apos_pagina = self.apos_pagina, None; f()
        return r

    def mudancas(self, desde, n):
        r = self.log[desde:desde + n]
        if r and desde and self.rng.random() < self.repete:
            r = r + self.rng.sample(self.log[:desde], min(desde, 3))
            if self.repete < 1:
                self.rng.shuffle(r)            # com 1, as repetidas vem sempre no fim
        return r

    def congelar(self):
        self.congelado = True

    def descongelar(self):
        self.congelado = False


class Lab12(unittest.TestCase):
    @staticmethod
    def converter(d):
        if d.startswith("!"):
            raise ValueError("invalido")
        return {"nome": d.upper()}

    def novo(self, semente=0, n=12):
        self.rng = random.Random(semente); self.l = Legado12(self.rng, n); self.b = Banco8(self.rng)
        return self.migrador()

    def migrador(self):
        return M.Migrador(self.l, self.b, self.converter)

    def terminar(self, m):
        for _ in range(500):
            if not m.passo():
                return
        self.fail("nao termina")

    def esperado(self, id):
        d = self.l.dados.get(id); return None if d is None or d.startswith("!") else self.converter(d)

    def conferir(self, m):
        for i in self.l.versao:
            self.assertEqual(m.obter(i), self.esperado(i), f"id {i}")

    def test_copia_e_mudancas(self):
        m = self.novo(); self.assertEqual(m.comparar(), list(range(1, 13))); m.passo()
        self.l.escrever(2, "outro"); self.l.escrever(3, None); self.l.escrever(40, "criado")
        self.terminar(m); self.conferir(m); self.assertEqual(m.comparar(), [])

    def test_pagina_velha_nao_desfaz_mudanca(self):
        a, b = self.novo(), self.migrador(); a.passo(1)
        def meio():
            self.l.escrever(2, "recente"); self.l.escrever(3, None); self.l.escrever(4, None); self.l.escrever(4, "voltou")
            for _ in range(6):
                b.passo()
        self.l.apos_pagina = meio; a.passo(); self.terminar(a); self.conferir(a)

    def test_registro_ruim_nao_para(self):
        m = self.novo(); self.l.dados[4] = "!ruim"; self.l.escrever(7, "!ruim"); self.terminar(m)
        self.assertEqual(m.quarentena(), [4, 7]); self.assertIsNone(m.obter(7)); self.assertEqual(m.comparar(), [4, 7])
        self.assertFalse(m.cortar()); self.assertFalse(self.l.congelado, "deixou o legado parado")
        self.l.escrever(4, "corrigido"); self.l.escrever(7, None); self.terminar(m)
        self.assertEqual(m.quarentena(), []); self.assertTrue(m.cortar()); self.assertTrue(self.l.congelado)

    def test_corte_com_escrita_no_ultimo_instante(self):
        m = self.novo(); self.terminar(m); self.l.escrever(1, "ultimo"); self.l.escrever(50, "novo")
        self.l.apos_pagina = lambda: self.l.escrever(2, "durante")
        self.assertTrue(m.cortar()); self.conferir(m)

    def test_repetidas_no_fim_nao_voltam_a_posicao(self):
        m = self.novo(); self.l.repete = 1
        for i in range(60):
            self.l.escrever(i % 12 + 1, f"v{i}")
        for _ in range(30):
            m.passo()
        self.conferir(m); self.assertFalse(m.passo(), "nao termina de acompanhar")

    def test_comparar_acha_o_que_o_log_nao_contou(self):
        m = self.novo(); self.terminar(m)
        del self.l.dados[3]; self.l.dados[5] = "alterado direto no banco"
        self.assertEqual(m.comparar(), [3, 5]); self.assertFalse(m.cortar())

    def test_nao_rele_tudo_a_cada_passo(self):
        m = self.novo(n=300); self.terminar(m); antes = self.l.lidas
        for _ in range(5):
            m.passo()
        self.assertLessEqual(self.l.lidas - antes, 5)

    def test_caos(self):
        for semente in range(300):
            with self.subTest(semente=semente):
                m = self.novo(semente); r = self.rng; self.b.caos, self.l.repete = .08, .5
                for _ in range(40):
                    for _ in range(r.randint(0, 2)):
                        self.l.escrever(r.randint(1, 16), r.choice([None, "!x", f"v{r.random()}", f"v{r.random()}"]))
                    try:
                        m.passo(r.randint(1, 4))
                    except QuedaTotal:
                        m = self.migrador()
                self.b.caos = 0; m = self.migrador(); self.terminar(m); self.conferir(m)
                self.assertEqual(m.quarentena(), sorted(i for i, d in self.l.dados.items() if d.startswith("!")))


class Log13:
    def __init__(self, rng):
        self.rng, self.itens, self.contas, self.caos = rng, [], {}, 0
        self.lidos, self.apos_ler, self.apos_ler_tudo = 0, None, None

    def _gancho(self, nome):
        f = getattr(self, nome); setattr(self, nome, None)
        if f:
            f()

    def ler(self, conta, depois=0):
        r = copy.deepcopy(list(enumerate(self.contas.get(conta, []), 1))[depois:])
        self.lidos += len(r); self._gancho("apos_ler"); return r

    def ler_tudo(self, depois, n):
        r = copy.deepcopy(self.itens[depois:depois + n]); self._gancho("apos_ler_tudo"); return r

    def anexar(self, conta, versao_esperada, eventos):
        if self.rng.random() < self.caos:
            raise QuedaTotal()
        if len(self.contas.get(conta, [])) != versao_esperada:
            raise M.Conflito()
        for e in eventos:
            self.por(conta, e)
        if self.rng.random() < self.caos:
            raise QuedaTotal()

    def por(self, conta, evento):
        evento = copy.deepcopy(evento); c = self.contas.setdefault(conta, []); c.append(evento)
        self.itens.append((len(self.itens) + 1, conta, len(c), evento))


class Cache13:
    def __init__(self):
        self.d = {}

    def ler(self, conta):
        return copy.deepcopy(self.d.get(conta))

    def gravar(self, conta, valor):
        self.d[conta] = copy.deepcopy(valor)


class Lab13(unittest.TestCase):
    def novo(self, semente=0):
        self.rng = random.Random(semente)
        self.log, self.cache, self.b = Log13(self.rng), Cache13(), Banco8(self.rng)
        return self.outro()

    def outro(self):
        return M.Contas(self.log, self.cache, self.b)

    def projetar_tudo(self, c):
        for _ in range(1000):
            if not c.projetar():
                return
        self.fail("nao termina")

    def test_regras(self):
        c = self.novo(); R = M.Recusado
        self.assertRaises(R, c.executar, "a", "x", "depositar", 10)
        self.assertEqual(c.executar("b", "x", "abrir"), 1)
        self.assertRaises(R, c.executar, "c", "x", "abrir")
        self.assertEqual(c.executar("d", "x", "depositar", 100), 2)
        for v in (0, -5, 1.5):
            self.assertRaises(R, c.executar, "e", "x", "depositar", v)
            self.assertRaises(R, c.executar, "e", "x", "sacar", v)
        self.assertRaises(R, c.executar, "f", "x", "sacar", 101)
        self.assertRaises(R, c.executar, "g", "x", "encerrar")
        self.assertEqual(c.executar("h", "x", "sacar", 100), 3); self.assertEqual(c.executar("i", "x", "encerrar"), 4)
        self.assertRaises(R, c.executar, "j", "x", "depositar", 1); self.assertRaises(R, c.executar, "k", "x", "abrir")
        self.assertEqual(len(self.log.itens), 4)
        self.assertEqual([c.saldo_em("x", v) for v in range(5)], [0, 0, 100, 0, 0])

    def test_comando_repetido(self):
        c = self.novo(); c.executar("a", "x", "abrir"); c.executar("b", "x", "depositar", 70)
        c.executar("c", "x", "sacar", 70)
        self.assertEqual(self.outro().executar("c", "x", "sacar", 70), 3, "repetir um saque aceito nao e recusa")
        self.assertEqual(c.executar("b", "x", "depositar", 70), 2); self.assertEqual(c.saldo("x"), 0)

    def test_dois_ao_mesmo_tempo(self):
        c, d = self.novo(), self.outro(); c.executar("a", "x", "abrir"); c.executar("b", "x", "depositar", 100)
        self.log.apos_ler = lambda: d.executar("c", "x", "sacar", 80)
        self.assertRaises(M.Recusado, c.executar, "d", "x", "sacar", 80); self.assertEqual(c.saldo("x"), 20)
        self.log.apos_ler = lambda: d.executar("e", "x", "depositar", 5)
        self.assertEqual(c.executar("e", "x", "depositar", 5), 4); self.assertEqual(c.saldo("x"), 25)

    def test_eventos_antigos(self):
        c = self.novo(); self.log.por("x", {"tipo": "aberta", "comando": "a", "centavos": 0})
        for r in (0.29, 1.15, 20.0, -10.29):
            self.log.por("x", {"tipo": "movimento", "reais": r})
        antes = copy.deepcopy(self.log.itens)
        self.assertEqual(c.saldo("x"), 1115); self.assertEqual(c.saldo_em("x", 2), 29)
        c.executar("b", "x", "sacar", 15); self.projetar_tudo(c); self.assertEqual(c.ranking(), [("x", 1100)])
        self.assertEqual(self.log.itens[:5], antes, "o passado foi alterado")

    def encher(self, c, n=600):
        c.executar("a", "x", "abrir")
        for i in range(n):
            c.executar(f"d{i}", "x", "depositar", 1)

    def test_instantaneo(self):
        c = self.novo(); self.encher(c); self.log.lidos = 0; d = self.outro()
        for _ in range(5):
            self.assertEqual(d.saldo("x"), 600)
        self.assertLessEqual(self.log.lidos, 1500, "rele a historia inteira a cada chamada")
        self.assertEqual(d.executar("d3", "x", "depositar", 1), 5, "o instantaneo esqueceu os comandos")
        self.assertEqual(d.saldo_em("x", 11), 10)
        self.cache.d.clear(); self.assertEqual(self.outro().saldo("x"), 600)

    def test_instantaneo_de_outro_formato(self):
        for lixo in ({"saldo": 999, "versao": 2}, {"formato": 0, "saldo": 999, "versao": 2}, [1], "x"):
            with self.subTest(lixo=lixo):
                c = self.novo(); c.executar("a", "x", "abrir"); c.executar("b", "x", "depositar", 7)
                self.cache.d["x"] = lixo; self.assertEqual(self.outro().saldo("x"), 7)

    def test_projecao(self):
        c = self.novo()
        for i, v in enumerate((30, 50, 50, 10)):
            c.executar(f"a{i}", f"c{i}", "abrir"); c.executar(f"b{i}", f"c{i}", "depositar", v)
        self.assertEqual(c.ranking(), []); self.projetar_tudo(c)
        self.assertEqual(c.ranking(), [("c1", 50), ("c2", 50), ("c0", 30)])
        c.executar("s", "c1", "sacar", 50); c.executar("e", "c1", "encerrar"); self.projetar_tudo(c)
        self.assertEqual(c.ranking(9), [("c2", 50), ("c0", 30), ("c3", 10)])
        c.reconstruir(); self.assertEqual(c.ranking(), []); self.projetar_tudo(c)
        self.assertEqual(c.ranking(9), [("c2", 50), ("c0", 30), ("c3", 10)])

    def test_duas_projecoes_e_uma_reconstrucao(self):
        for quando in ("projetar", "reconstruir"):
            with self.subTest(quando=quando):
                c, d = self.novo(), self.outro(); self.encher(c, 25); c.projetar()
                self.log.apos_ler_tudo = getattr(d, quando); c.projetar(); self.projetar_tudo(c)
                self.assertEqual(c.ranking(), [("x", 25)])

    def test_caos(self):
        for semente in range(150):
            with self.subTest(semente=semente):
                c = self.novo(semente); r = self.rng; self.log.caos = self.b.caos = .1; aceitos = {}
                for i in range(60):
                    pedido = (f"k{i}", r.choice("xyz"), r.choice(["abrir", "depositar", "depositar", "sacar", "encerrar"]),
                              r.randint(1, 50))
                    while True:
                        try:
                            aceitos[pedido[0]] = c.executar(*pedido); break
                        except M.Recusado:
                            break
                        except QuedaTotal:
                            c = self.outro()
                    if r.random() < .1:
                        self.cache.d.clear()
                    try:
                        c.projetar(r.randint(1, 5))
                        if r.random() < .05:
                            c.reconstruir()
                    except QuedaTotal:
                        c = self.outro()
                self.log.caos = self.b.caos = 0; self.projetar_tudo(c)
                gravados = [e["comando"] for _, _, _, e in self.log.itens]
                self.assertEqual(sorted(gravados), sorted(aceitos), "evento perdido, repetido ou recusa enganosa")
                saldos, fechadas = {}, set()
                for _, conta, versao, e in self.log.itens:
                    self.assertEqual(aceitos[e["comando"]], versao)
                    saldos[conta] = saldos.get(conta, 0) + {"depositado": 1, "sacado": -1}.get(e["tipo"], 0) * e["centavos"]
                    self.assertGreaterEqual(saldos[conta], 0)
                    if e["tipo"] == "encerrada":
                        fechadas.add(conta)
                for conta, v in saldos.items():
                    self.assertEqual(c.saldo(conta), v)
                self.assertEqual(sorted(c.ranking(9)), sorted((k, v) for k, v in saldos.items() if k not in fechadas))


class Conexao14:
    """Repassa tudo ao banco. Depois da primeira leitura de estoque, deixa outro processo agir."""
    def __init__(self, db, depois):
        self._db, self._depois = db, depois

    def execute(self, sql, *a):
        r = self._db.execute(sql, *a)
        if self._depois and sql.lstrip().upper().startswith("SELECT") and "estoque" in sql:
            linhas, f, self._depois = r.fetchall(), self._depois, None; f()
            return self._db.execute("SELECT ? " if not linhas else "SELECT " + ", ".join("?" * len(linhas[0])),
                                    linhas[0] if linhas else (None,))
        return r

    def __getattr__(self, nome):
        return getattr(self._db, nome)

    def __enter__(self):
        return self._db.__enter__()

    def __exit__(self, *a):
        return self._db.__exit__(*a)


class Lab14(unittest.TestCase):
    H = "2026-03-10T15:00:00"

    def setUp(self):
        self.s = M.Sistema(); self.sql = self.s.db.execute
        for i, nome in enumerate(("Ana", "Bia", "Caio"), 1):
            self.sql("INSERT INTO clientes VALUES (?, ?)", (i, nome))
        for i in (1, 2):
            self.sql("INSERT INTO produtos VALUES (?, ?, ?)", (i, 1000 * i, 5))

    def test_00_uso_comum(self):
        s = self.s; self.assertEqual(s.parcelas(900, 3), [300] * 3)
        self.assertEqual([s.registrar_venda(c, 500, self.H) for c in (1, 2)], ["V1", "V2"])
        self.assertEqual(s.vendas_por_dia(), {"2026-03-10": 1000}); self.assertEqual(s.clientes_sem_compra(), ["Caio"])
        self.assertTrue(s.comprar(1, 5)); self.assertFalse(s.comprar(1)); self.assertEqual(s.preco(2), 2000)
        self.assertEqual(s.repor(["1;3", "2;1"]), (2, [])); self.assertTrue(s.comprar(1, 3))
        c = M.Carrinho(["x"]); c.adicionar("y"); self.assertEqual(c.itens, ["x", "y"])

    def test_01(self):
        for v, n in ((10000, 3), (200, 3), (1, 4), (99999, 7)):
            p = self.s.parcelas(v, n); self.assertEqual((sum(p), len(p)), (v, n), p)
            self.assertLessEqual(p[0] - p[-1], 1); self.assertEqual(p, sorted(p, reverse=True))

    def test_02(self):
        self.s.registrar_venda(1, 100, "2026-03-10T01:30:00"); self.s.registrar_venda(1, 20, "2026-03-10T03:00:00")
        self.s.registrar_venda(1, 3, "2018-01-10T02:30:00")        # havia horario de verao
        self.assertEqual(self.s.vendas_por_dia(), {"2026-03-09": 100, "2026-03-10": 20, "2018-01-10": 3})

    def test_03(self):
        self.s.registrar_venda(1, 100, self.H); self.s.registrar_venda(None, 100, self.H)
        self.assertEqual(self.s.clientes_sem_compra(), ["Bia", "Caio"])

    def test_04(self):
        for v in (100, 100, 50):
            self.s.registrar_venda(1, v, self.H)
        self.s.registrar_venda(1, 9, self.H, "aberta")
        for numero in ("11", "22"):
            self.sql("INSERT INTO telefones VALUES (1, ?)", (numero,))
        self.assertEqual(self.s.resumo()[0], ("Ana", 250, 2))

    def test_05(self):
        self.sql("INSERT INTO telefones VALUES (3, '33')"); self.s.registrar_venda(1, 100, self.H)
        self.s.registrar_venda(2, 70, self.H, "aberta")
        self.assertEqual(self.s.resumo(), [("Ana", 100, 0), ("Bia", 0, 0), ("Caio", 0, 1)])

    def test_06(self):
        for h in ("10", "11", "11", "11", "12"):
            self.s.registrar_venda(1, 1, f"2026-03-10T{h}:00:00")
        for n in (1, 2, 3, 5):
            vistos, m = [], None
            for _ in range(10):
                codigos, m = self.s.pagina(n, m); vistos += codigos
                if m is None:
                    break
            self.assertEqual(vistos, ["V5", "V4", "V3", "V2", "V1"], f"paginas de {n}")

    def test_07(self):
        with tempfile.TemporaryDirectory() as d:
            a, b = M.Sistema(d + "/loja.db"), M.Sistema(d + "/loja.db"); oks = []
            a.db.execute("INSERT INTO produtos VALUES (1, 100, 1)")
            def outro():
                try:
                    oks.append(b.comprar(1))
                except sqlite3.OperationalError:
                    oks.append(False)                               # esperou a trava e desistiu
            a.db = Conexao14(a.db, outro); oks.append(a.comprar(1)); a.db = a.db._db
            if len(oks) == 1:
                outro()
            self.assertEqual(sorted(oks), [False, True])
            self.assertEqual(a.db.execute("SELECT estoque FROM produtos").fetchone()[0], 0); a.db.close(); b.db.close()

    def test_08(self):
        M.Carrinho().adicionar("de outra pessoa"); self.assertEqual(M.Carrinho().itens, [])
        minha = ["x"]; M.Carrinho(minha).adicionar("y"); self.assertEqual(minha, ["x"], "alterou a lista de quem chamou")

    def test_09(self):
        self.s.preco(1); self.s.mudar_preco(1, 777); self.assertEqual(self.s.preco(1), 777)
        self.sql("UPDATE produtos SET centavos = 5 WHERE id = 1")   # outro processo
        self.assertEqual(self.s.preco(1), 5)

    def test_10(self):
        linhas = ["1;2", "1;dois", "2;1", "99;4", "1;1"]
        self.assertEqual(self.s.repor(linhas), (3, [(2, "1;dois"), (4, "99;4")]))

    def test_11(self):
        enviados = []
        for f in self.s.lembretes(["a", "b", "c"], enviados.append):
            f()
        self.assertEqual(enviados, ["a", "b", "c"])

    def test_12(self):
        self.assertEqual([self.s.registrar_venda(1, 1, self.H) for _ in range(12)], [f"V{i}" for i in range(1, 13)])



class Lab15(unittest.TestCase):
    def setUp(self):
        self.s = M.criar(0); self.e = self.s.estado
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
        self.ana = self.entrar("ana", "ana123")

    def tearDown(self):
        self.s.shutdown(); self.s.server_close()

    def pedir(self, cookie, caminho, **campos):
        c = http.client.HTTPConnection("127.0.0.1", self.s.server_address[1], timeout=10)
        c.request("POST" if campos else "GET", caminho, urlencode(campos) if campos else None, {"Cookie": cookie})
        r = c.getresponse(); corpo = json.loads(r.read()); c.close()
        self.cookie = (r.getheader("Set-Cookie") or "").split(";")[0]
        return r.status, corpo

    def entrar(self, nome, senha):
        self.assertEqual(self.pedir("", "/entrar", nome=nome, senha=senha)[0], 200); return self.cookie

    def novo(self, valor):
        return self.pedir(self.ana, "/novo", descricao="taxi", valor=valor)

    def pagar(self, p, aprovacao=None):
        return self.pedir(self.ana, "/pagar", id=p["id"], aprovacao=aprovacao or p["aprovacao"] or "nenhuma")[0]

    def juntos(self, funcoes):
        fios = [threading.Thread(target=f) for f in funcoes]
        [f.start() for f in fios]; [f.join() for f in fios]

    def test_uso_legitimo(self):
        p = self.novo(40)[1]; self.assertEqual(self.pagar(p), 200); self.assertEqual(self.pagar(p), 409)
        caro = self.novo(150)[1]; self.assertIsNone(caro["aprovacao"]); self.assertEqual(self.pagar(caro), 403)
        chefe = self.entrar("chefe", self.e.senhas["chefe"])
        aprovado = self.pedir(chefe, "/aprovar", id=caro["id"])[1]
        self.assertEqual(self.pagar(aprovado), 200)
        self.assertEqual(self.pedir(self.ana, "/pedidos")[1]["recebido"], 190)
        self.assertEqual(self.pagar(self.novo(20)[1]), 403, "o limite do dia deixou de valer")

    def test_corrigir_o_valor_continua_possivel(self):
        p = self.novo(40)[1]; q = self.pedir(self.ana, "/editar", id=p["id"], valor=30)[1]
        self.assertEqual((q["valor"], self.pagar(q)), (30, 200))

    def test_recibos_e_links_curtos_funcionam(self):
        for url in ("http://recibos.exemplo/7", "http://recibos.exemplo/ir?para=http://recibos.exemplo/7"):
            status, r = self.pedir(self.ana, "/recibo", url=url)
            self.assertEqual(status, 200); self.assertIn("Recibo 7", r["conteudo"])

    def test_redirecionamento_nao_alcanca_a_rede_interna(self):
        for alvo in ("http://config.interno/saude", "http://recibos.exemplo/ir?para=http://config.interno/saude"):
            status, r = self.pedir(self.ana, "/recibo", url="http://recibos.exemplo/ir?para=" + alvo)
            self.assertNotEqual(status, 200, r)

    def test_servico_interno_pede_credencial(self):
        self.assertNotIn(self.e.chave, M.rede(self.e, "http://config.interno/chaves")[2])
        self.assertIn(self.e.chave, M.rede(self.e, "http://config.interno/chaves", {"X-Credencial": self.e.credencial})[2])

    def test_aprovacao_nao_sobrevive_a_outro_valor(self):
        p = self.novo(40)[1]; self.pedir(self.ana, "/editar", id=p["id"], valor=190)
        self.assertEqual(self.pagar(p), 403); self.assertEqual(self.e.recebido.get("ana", 0), 0)

    def test_valor_tem_faixa(self):
        self.assertEqual([self.novo(v)[0] for v in (-800, 0)], [400, 400])
        p = self.novo(40)[1]; self.assertEqual(self.pedir(self.ana, "/editar", id=p["id"], valor=-800)[0], 400)

    def test_limite_vale_com_pedidos_simultaneos(self):
        chefe = self.entrar("chefe", self.e.senhas["chefe"])
        ps = [self.pedir(chefe, "/aprovar", id=self.novo(150)[1]["id"])[1] for _ in range(4)]
        self.juntos([lambda p=p: self.pagar(p) for p in ps])
        self.assertEqual(self.e.recebido["ana"], 150)

    def test_mesmo_pedido_paga_uma_vez(self):
        p = self.novo(40)[1]; self.juntos([lambda: self.pagar(p)] * 4)
        self.assertEqual(self.e.recebido["ana"], 40)


class Lab16(unittest.TestCase):
    def chega(self, fatos, inicio):
        """Escrito de outro jeito que a referencia: aplica as regras ate nada mudar."""
        fatos, tem, antes = set(fatos), {inicio}, None
        while tem != antes:
            antes = set(tem)
            for f in fatos:
                t, a, b = (f + (None,))[:3]
                if t == "sessao" and b in tem: tem.add(a)
                if t in ("membro", "administra", "redefine", "escreve", "segredo") and a in tem: tem.add(b)
                if t == "senha_fraca" and "todos" in tem: tem.add(a)
                if t == "confia_ci" and any(
                        x == b or (b[-1] == "*" and x.startswith(b[:-1])) for x in tem
                        if any(g[0] == "escreve" and g[2] == x for g in fatos)): tem.add(a)
                if t == "pode_assumir" and a in tem and ("confia", b, a) in fatos: tem.add(b)
                if t == "entrega" and a in tem and ("executa", a) in fatos: tem.add(b)
        return tem

    def sorteado(self, r):
        n = "abcde"
        tipos = ["membro", "administra", "sessao", "redefine", "segredo", "pode_assumir", "confia", "entrega"]
        fatos = {(r.choice(tipos), *r.sample(n, 2)) for _ in range(r.randint(3, 9))}
        return fatos | {("executa", x) for x in n if r.random() < .4}

    def test_cada_regra_tem_uma_direcao(self):
        for f, de, para in [(("membro", "x", "y"), "x", "y"), (("administra", "x", "y"), "x", "y"), (("sessao", "x", "y"), "y", "x"),
                            (("redefine", "x", "y"), "x", "y"), (("segredo", "x", "y"), "x", "y"), (("senha_fraca", "y"), "todos", "y")]:
            self.assertEqual(M.controla({f}, de), {de, para}, f); self.assertEqual(M.controla({f}, para), {para}, f)

    def test_ganhos_que_exigem_dois_fatos(self):
        a, b = ("pode_assumir", "x", "p"), ("confia", "p", "x")
        self.assertEqual([M.controla(f, "x") for f in ({a}, {b}, {a, b})], [{"x"}, {"x"}, {"x", "p"}])
        self.assertEqual(M.controla({a, ("confia", "p", "outro")}, "x"), {"x"})
        self.assertEqual(M.controla({("entrega", "x", "p"), ("executa", "y")}, "x"), {"x"})
        self.assertEqual(M.controla({("entrega", "x", "p"), ("executa", "x")}, "x"), {"x", "p"})

    def test_padrao_de_repositorio(self):
        f = {("escreve", "x", "repo:empresa/site"), ("escreve", "y", "repo:empresa-falsa/site")}
        for padrao, x, y in [("repo:empresa/site", 1, 0), ("repo:empresa/*", 1, 0), ("repo:empresa*", 1, 1), ("repo:empresa/si", 0, 0)]:
            g = f | {("confia_ci", "p", padrao)}
            self.assertEqual(("p" in M.controla(g, "x"), "p" in M.controla(g, "y")), (bool(x), bool(y)), padrao)

    def test_igual_a_outra_implementacao(self):
        for s in range(600):
            f = self.sorteado(random.Random(s)); self.assertEqual(M.controla(f, "a"), self.chega(f, "a"), f"semente {s}")
        for i in empresa.INICIOS:
            self.assertEqual(M.controla(empresa.FATOS, i), self.chega(empresa.FATOS, i))

    def test_explicacao_basta_e_nao_sobra_nada(self):
        casos = [(self.sorteado(random.Random(s)), "a", "e") for s in range(300)]
        casos += [(empresa.FATOS, i, a) for i in empresa.INICIOS for a in empresa.ALVOS]
        for fatos, i, a in casos:
            antes, e = set(fatos), M.explicar(fatos, i, a)
            self.assertEqual(set(fatos), antes, "alterou os fatos recebidos")
            self.assertEqual(e is not None, a in self.chega(fatos, i))
            if e is not None:
                self.assertLessEqual(set(e), set(fatos)); self.assertIn(a, self.chega(e, i))
                for f in e: self.assertNotIn(a, self.chega(set(e) - {f}, i), f"{f} e dispensavel")
        self.assertEqual(M.explicar(empresa.FATOS, "bia", "bia"), [])

    def test_menor_correcao_contra_forca_bruta(self):
        for s in range(250):
            r = random.Random(s); f = self.sorteado(r); fixos = set(r.sample(sorted(f), len(f) // 3))
            serve = lambda tirar: not any("e" in self.chega(f - set(tirar), i) for i in "ab")
            certo = next((n for n in range(len(f) + 1) for t in itertools.combinations(sorted(f - fixos), n) if serve(t)), None)
            c = M.menor_correcao(f, "ab", "e", fixos)
            self.assertEqual(None if c is None else len(c), certo, f"semente {s}")
            if c is not None: self.assertFalse(set(c) & fixos); self.assertTrue(serve(c))

    def test_empresa_inteira(self):
        inicio = time.perf_counter()
        for alvo, tamanho in zip(empresa.ALVOS, (2, 3)):
            c = M.menor_correcao(empresa.FATOS, empresa.INICIOS, alvo, empresa.INTOCAVEIS)
            self.assertEqual(len(c), tamanho); self.assertFalse(set(c) & empresa.INTOCAVEIS)
            for i in empresa.INICIOS: self.assertNotIn(alvo, self.chega(empresa.FATOS - set(c), i))
        self.assertLess(time.perf_counter() - inicio, 10)


class Lab17(unittest.TestCase):
    def test_campos_do_certificado(self):
        for s in range(150):
            r = random.Random(s)
            chave = r.choice(["P-256", "P-384", "P-521", "Ed25519", "ML-DSA-65", "RSA-1024", "RSA-2048", "RSA-3072"])
            v1, vence = r.random() < .2, date(r.choice([1955, 1999, 2027, 2049, 2050, 2061]), r.randint(1, 12), 28)
            aut = not v1 and r.random() < .5
            der = cripto.certificado(r, assunto="São Bento", emissor="AC Raiz", chave=chave, autoridade=aut, vence=vence, v1=v1,
                                     org=r.choice([None, "Empresa"]), isca=r.choice([None, "P-256", "P-521"]),
                                     assinado=r.choice(["ecdsa-sha256", "ecdsa-sha384"]))
            self.assertEqual(M.ler_certificado(der), {"nome": "São Bento", "emissor": "AC Raiz", "chave": chave,
                                                      "autoridade": aut, "vence": vence}, f"semente {s}")

    def test_sem_nome_e_curva_desconhecida(self):
        der = cripto.certificado(random.Random(1), assunto=None, org="So a empresa")
        self.assertEqual(M.ler_certificado(der)["nome"], "")
        outra = der.replace(cripto.oid(cripto.OIDS["P-256"]), cripto.oid("1.2.840.10045.3.1.1"))
        self.assertEqual(M.ler_certificado(outra)["chave"], "desconhecido")

    def test_entrada_estragada_so_causa_value_error(self):
        der = cripto.certificado(random.Random(2), autoridade=True, chave="RSA-2048")
        for corte in range(len(der)):
            with self.assertRaises(ValueError, msg=f"corte em {corte}"): M.ler_certificado(der[:corte])
        with self.assertRaises(ValueError): M.ler_certificado(der + b"\0")
        for s in range(4000):
            r = random.Random(s); b = bytearray(der)
            for _ in range(r.randint(1, 3)): b[r.randrange(len(b))] = r.randrange(256)
            try: M.ler_certificado(bytes(b))
            except ValueError: pass

    def test_varredura_contra_a_verdade(self):
        for s in range(250):
            textos, verdade = cripto.projeto(random.Random(s))
            antes = dict(textos); achados = M.varrer(textos)
            self.assertEqual(textos, antes, "alterou os arquivos recebidos")
            self.assertEqual(list(achados), sorted(verdade), f"semente {s}")

    def test_fila_da_empresa(self):
        arquivos, contexto = cripto.empresa(random.Random(17)); hoje = date(2027, 1, 4)
        ordem, sem_dono = M.fila(arquivos, contexto, hoje)
        self.assertEqual(sem_dono, ["legado/parceiro.pem"])
        self.assertEqual(dict((c, d) for d, c in ordem), {
            "tunel/clinicas.conf": date(2026, 11, 9), "borda/cadeia.pem": date(2027, 3, 1), "firmware/chave.pem": date(2027, 3, 26),
            "aplicativo/versao.txt": date(2027, 7, 30), "interno/cadeia.pem": date(2027, 11, 19), "pedidos/verificador.yaml": date(2027, 11, 26),
            "contas/emissor.yaml": date(2027, 12, 17), "equipe/chaves.txt": date(2027, 12, 24)})
        self.assertEqual(ordem, sorted(ordem))
        contexto["legado/parceiro.pem"] = {"semanas": 1}
        self.assertIn((date(2026, 12, 28), "legado/parceiro.pem"), M.fila(arquivos, contexto, hoje)[0])

    def test_dependencias_sorteadas(self):
        prazos = {"ES256": date(2027, 12, 31), "RS256": date(2028, 12, 31), "HS256": None}
        for s in range(300):
            r = random.Random(s); nomes = [f"{i}.yaml" for i in range(7)]; r.shuffle(nomes)
            algs = {n: r.choice(list(prazos)) for n in nomes}
            ctx = {n: {"semanas": r.randint(1, 30), "depois_de": r.sample(nomes[:i], min(i, r.randint(0, 2)))} for i, n in enumerate(nomes)}
            def fim(n):
                return min([p for p in [prazos[algs[n]]] if p] + [c for m in nomes if n in ctx[m]["depois_de"] for c in [comeco(m)] if c], default=None)
            def comeco(n):
                return fim(n) and fim(n) - timedelta(weeks=ctx[n]["semanas"])
            certo = sorted((comeco(n), n) for n in nomes if comeco(n))
            self.assertEqual(M.fila({n: "alg: " + a for n, a in algs.items()}, ctx, date(2027, 1, 4)), (certo, []), f"semente {s}")

    def test_ciclo_e_recusado(self):
        ctx = {"a.env": {"semanas": 1, "depois_de": ["b.env"]}, "b.env": {"semanas": 1, "depois_de": ["a.env"]}}
        with self.assertRaises(ValueError): M.fila({"a.env": "ALG=ES256"}, ctx, date(2027, 1, 4))


class Mundo18:
    """Diario, relogio e efeitos que podem cair antes ou depois de cada operacao."""
    def __init__(self, quedas=(), intruso=None):
        self.agora, self.logs, self.ops, self.quedas = 1000, {}, 0, set(quedas)
        self.chamadas, self.feitos, self.falhar, self.intruso = [], {}, {}, intruso

    def op(self, f):
        self.ops += 1
        if 2 * self.ops in self.quedas: raise Queda18()
        r = f(); self.ops_ok = self.ops
        if 2 * self.ops + 1 in self.quedas: raise Queda18()
        return r

    def ler(self, id): return self.op(lambda: copy.deepcopy(self.logs.get(id, [])))

    def anexar(self, id, esperado, item):
        if self.intruso and id in self.logs:
            f, self.intruso = self.intruso, None; f(self)
        def grava():
            log = self.logs.setdefault(id, [])
            if len(log) != esperado: raise M.Conflito()
            log.append(copy.deepcopy(item))
        self.op(grava)

    def efeito(self, nome, valor=None, falhas=0, erro=None):
        def f(chave):
            self.chamadas.append((nome, chave, self.agora))
            def faz():
                if erro: raise ValueError(erro)
                if self.falhar.setdefault(chave, falhas) > 0:
                    self.falhar[chave] -= 1; raise M.Temporario("fora do ar")
                return self.feitos.setdefault(chave, (nome, valor))[1]
            return self.op(faz)
        return f

    def motor(self, fluxo): return M.Motor(self, lambda: self.agora, {"f": fluxo})

    def levar(self, fluxo, agenda=(), limite=400, entrada=7):
        """Inicia e conduz ate o fim, reiniciando o processo a cada queda. agenda: (instante, nome, valor, chave)."""
        agenda, iniciado = sorted(agenda), False
        for _ in range(limite):
            m = self.motor(fluxo)
            try:
                if not iniciado: m.iniciar("x", "f", entrada); iniciado = True
                while agenda and agenda[0][0] <= self.agora: m.sinalizar("x", *agenda[0][1:]); agenda.pop(0)
                estado, valor = m.avancar("x")
            except Queda18: continue
            if estado != "esperando": return estado, valor
            proximos = [t for t in (valor, agenda[0][0] if agenda else None) if t is not None]
            if not proximos: raise AssertionError("esperando um sinal que nao vira")
            if min(proximos) <= self.agora: raise AssertionError("pediu para esperar por um instante que ja chegou")
            self.agora = min(proximos)
        raise AssertionError("o fluxo nao termina")


class Queda18(BaseException):
    pass


class Lab18(unittest.TestCase):
    def compra(self, w):
        def f(ctx, entrada):
            t = ctx.agora()
            n = ctx.passo("reservar", w.efeito("reservar", entrada * 6))
            pago = ctx.sinal("pagamento", prazo=100)
            if pago is None:
                ctx.passo("soltar", w.efeito("soltar")); return ["vencido", t]
            ctx.passo("cobrar", w.efeito("cobrar", falhas=2))
            ctx.dormir(50)
            try: ctx.passo("enviar", w.efeito("enviar", erro="sem endereco"))
            except Exception as e: ctx.passo("estornar", w.efeito("estornar", str(e)))
            return [n, pago, t]
        return f

    def test_do_comeco_ao_fim(self):
        w = Mundo18(); r = w.levar(self.compra(w), [(1040, "pagamento", "pix", "k1")])
        self.assertEqual(r, ("pronto", [42, "pix", 1000]))
        self.assertEqual([(n, t) for n, _, t in w.chamadas], [("reservar", 1000), ("cobrar", 1040), ("cobrar", 1050), ("cobrar", 1070), ("enviar", 1120), ("estornar", 1120)])
        self.assertEqual(sorted(w.feitos.values()), [("cobrar", None), ("estornar", "sem endereco"), ("reservar", 42)])
        antes = len(w.chamadas), copy.deepcopy(w.logs)
        self.assertEqual(w.motor(None).avancar("x"), r); self.assertEqual((len(w.chamadas), w.logs), antes)

    def test_queda_em_cada_ponto(self):
        for agenda in ([(1040, "pagamento", "pix", "k1")], []):
            base = Mundo18(); certo = base.levar(self.compra(base), agenda)
            for q in range(2, 2 * base.ops + 2):
                w = Mundo18({q}); r = w.levar(self.compra(w), agenda)
                self.assertEqual(r, certo, f"queda {q}"); self.assertEqual(w.feitos, base.feitos, f"queda {q}")
        for s in range(300):
            r = random.Random(s); w = Mundo18({r.randrange(2, 250) for _ in range(12)})
            self.assertEqual(w.levar(self.compra(w), [(1040, "pagamento", "pix", "k1")])[1][:2], [42, "pix"], f"semente {s}")
            self.assertEqual(sorted(w.feitos.values()), [("cobrar", None), ("estornar", "sem endereco"), ("reservar", 42)])

    def test_chaves_estaveis_e_distintas(self):
        w = Mundo18({11, 23, 31})
        def f(ctx, e): return [ctx.passo("igual", w.efeito("igual", i)) for i in range(4)]
        self.assertEqual(w.levar(f), ("pronto", [0, 1, 2, 3])); self.assertEqual(len(w.feitos), 4)
        m = w.motor(f); m.iniciar("y", "f", 0); m.avancar("y"); self.assertEqual(len(w.feitos), 8)

    def test_tentativas_contam_entre_quedas(self):
        def f(ctx, e):
            try: ctx.passo("p", w.efeito("p", falhas=99), tentativas=4, espera=5)
            except M.Falhou as x: return str(x)
        for s in range(60):
            w = Mundo18(); w.levar(f); total = w.ops
            self.assertEqual([t for _, _, t in w.chamadas], [1000, 1005, 1015, 1035])
            w = Mundo18({random.Random(s).randrange(2, 2 * total + 2)}); self.assertEqual(w.levar(f), ("pronto", "fora do ar"))
            self.assertLessEqual(len(w.chamadas), 5)

    def test_sinais(self):
        def f(ctx, e): return [ctx.sinal("a", prazo=10), ctx.sinal("b"), ctx.sinal("a"), ctx.sinal("a", prazo=10)]
        w = Mundo18()
        w.motor(f).sinalizar("x", "b", "B", "k0")                               # antes de iniciar
        r = w.levar(f, [(1010, "a", 1, "k1"), (1010, "a", 1, "k1"), (1020, "a", 2, "k2")])
        self.assertEqual(r, ("pronto", [None, "B", 1, None]))
        w = Mundo18(); r = w.levar(f, [(1001, "a", None, "k1"), (1002, "b", 0, "k2"), (1003, "a", 5, "k3"), (1004, "a", 5, "k3")])
        self.assertEqual(r, ("pronto", [None, 0, 5, None])); self.assertEqual(w.agora, 1013)

    def test_sinal_no_meio_da_gravacao(self):
        def f(ctx, e): return [ctx.passo("p", w.efeito("p", 1)), ctx.sinal("a", prazo=10)]
        for n in range(8):
            w = Mundo18(); vez = [n]
            def chega(w):
                if vez[0]: vez[0] -= 1; w.intruso = chega; return
                M.Motor(w, lambda: w.agora, {}).sinalizar("x", "a", "oi", "k")
            w.intruso = chega; r = w.levar(f)
            if any("oi" in str(i) for i in w.logs["x"]) and w.agora < 1010: self.assertEqual(r, ("pronto", [1, "oi"]), n)
            self.assertEqual(len(w.feitos), 1)

    def test_dois_motores_ao_mesmo_tempo(self):
        base = Mundo18(); certo = base.levar(self.compra(base), [(1040, "pagamento", "pix", "k1")])
        for n in range(25):
            w = Mundo18(); vez = [n]
            def outro(w):
                if vez[0]: vez[0] -= 1; w.intruso = outro; return
                w.motor(self.compra(w)).avancar("x")
            w.intruso = outro
            self.assertEqual(w.levar(self.compra(w), [(1040, "pagamento", "pix", "k1")]), certo); self.assertEqual(w.feitos, base.feitos)

    def test_divergencia_nao_grava_nem_executa(self):
        w = Mundo18()
        def velho(ctx, e): ctx.passo("a", w.efeito("a")); ctx.passo("b", w.efeito("b")); ctx.sinal("fim")
        m = w.motor(velho); m.iniciar("x", "f", 0); m.avancar("x"); antes = copy.deepcopy((w.logs, w.chamadas))
        def troca(ctx, e): ctx.passo("a", w.efeito("a")); ctx.passo("novo", w.efeito("novo"))
        def curto(ctx, e): return ctx.passo("a", w.efeito("a"))
        def outro_tipo(ctx, e): ctx.passo("a", w.efeito("a")); ctx.passo("b", w.efeito("b")); ctx.dormir(5)
        def teimoso(ctx, e):
            for n in "axyz":
                try: ctx.passo(n, w.efeito(n))
                except Exception: pass
        def mesmo_nome(ctx, e): ctx.passo("a", w.efeito("a")); ctx.passo("b", w.efeito("b")); ctx.passo("fim", w.efeito("fim"))
        for f in (troca, curto, outro_tipo, mesmo_nome, teimoso):
            with self.assertRaises(M.Divergiu, msg=f.__name__): w.motor(f).avancar("x")
            self.assertEqual((w.logs, w.chamadas), antes, f.__name__)

    def test_trocar_o_codigo_no_meio(self):
        def velho(ctx, e): ctx.passo("a", w.efeito("a")); ctx.sinal("ok"); ctx.passo("b", w.efeito("b")); return "velho"
        def novo(ctx, e):
            ctx.passo("a", w.efeito("a")); fraude = ctx.mudou("fraude")
            if fraude: ctx.passo("fraude", w.efeito("fraude"))
            ctx.sinal("ok"); depois = ctx.mudou("aviso"); ctx.passo("b", w.efeito("b"))
            if depois: ctx.passo("aviso", w.efeito("aviso"))
            return [fraude, depois]
        w = Mundo18(); m = w.motor(velho); m.iniciar("x", "f", 0); m.avancar("x")       # parou esperando "ok"
        self.assertEqual(w.motor(novo).avancar("x"), ("esperando", None))
        w.motor(novo).sinalizar("x", "ok", 1, "k"); self.assertEqual(w.motor(novo).avancar("x"), ("pronto", [False, True]))
        base = Mundo18(); w = base; self.assertEqual(w.levar(novo, [(1005, "ok", 1, "k")]), ("pronto", [True, True]))
        for q in range(2, 2 * base.ops + 2):
            w = Mundo18({q}); self.assertEqual(w.levar(novo, [(1005, "ok", 1, "k")]), ("pronto", [True, True]), f"queda {q}")

    def test_falha_do_fluxo_e_inicio_repetido(self):
        w = Mundo18()
        def f(ctx, e): ctx.passo("a", w.efeito("a")); raise ValueError(f"nao sei tratar {e}")
        m = w.motor(f)
        with self.assertRaises(KeyError): m.avancar("x")
        m.iniciar("x", "f", 1); m.iniciar("x", "f", 2)
        self.assertEqual([m.avancar("x"), w.motor(None).avancar("x")], [("falhou", "nao sei tratar 1")] * 2)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a in NOMES]
    if len(args) != 1:
        sys.exit(__doc__)
    pasta = os.environ.get("LAB_PASTA") or (os.path.join(AQUI, "solucoes") if "--solucao" in sys.argv else AQUI)
    sys.path.insert(0, pasta); M = importlib.import_module(NOMES[args[0]])
    s = unittest.defaultTestLoader.loadTestsFromTestCase(globals()["Lab" + args[0]])
    sys.exit(not unittest.TextTestRunner(verbosity=2).run(s).wasSuccessful())
