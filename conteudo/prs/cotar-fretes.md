# Consultar as transportadoras ao mesmo tempo

aulas: engenharia-8, engenharia-17, engenharia-10
minutos: 12
decisao: aprovar

O cálculo do frete pergunta a cada transportadora, uma depois da outra. Com seis, a tela leva 4 segundos em um dia normal. Quando uma delas trava, leva até o navegador desistir.

Agora perguntamos a todas juntas e esperamos no máximo 2 segundos. Quem não responder fica fora da lista, como já acontecia com quem dava erro. O produto prefere mostrar menos opções a fazer a pessoa esperar.

Sobe o `go.mod` para 1.25 por causa do `WaitGroup.Go`; a imagem de produção já usa essa versão. Os testes passam com `-race`.

```diff go.mod
@@ -1,3 +1,3 @@
 module loja
 
-go 1.24
+go 1.25
```

```diff frete/cotar.go
@@ -1,45 +1,63 @@
 // Package frete pergunta o preço às transportadoras.
 package frete
 
 import (
 	"context"
 	"errors"
 	"log/slog"
 	"slices"
+	"sync"
+	"time"
 )
 
+const prazo = 2 * time.Second
+
 var ErrSemCotacao = errors.New("nenhuma transportadora respondeu")
 
 type Pacote struct {
 	CEP    string
 	Gramas int
 }
 
 type Cotacao struct {
 	Transportadora string
 	Centavos       int
 }
 
 // Transportadora é implementada com uma chamada HTTP, que para quando ctx termina.
 type Transportadora interface {
 	Nome() string
 	Cotar(ctx context.Context, p Pacote) (Cotacao, error)
 }
 
-// Cotar devolve as cotações recebidas, da mais barata para a mais cara.
+// Cotar devolve as cotações recebidas dentro do prazo, da mais barata para a mais cara.
 func Cotar(ctx context.Context, ts []Transportadora, p Pacote) ([]Cotacao, error) {
+	ctx, cancelar := context.WithTimeout(ctx, prazo)
+	defer cancelar()
+
+	respostas := make([]*Cotacao, len(ts))
+	var grupo sync.WaitGroup
+	for i, t := range ts {
+		grupo.Go(func() {
+			c, err := t.Cotar(ctx, p)
+			if err != nil {
+				slog.Warn("cotação falhou", "transportadora", t.Nome(), "erro", err)
+				return
+			}
+			respostas[i] = &c
+		})
+	}
+	grupo.Wait()
+
 	var cotacoes []Cotacao
-	for _, t := range ts {
-		c, err := t.Cotar(ctx, p)
-		if err != nil {
-			slog.Warn("cotação falhou", "transportadora", t.Nome(), "erro", err)
-			continue
+	for _, r := range respostas {
+		if r != nil {
+			cotacoes = append(cotacoes, *r)
 		}
-		cotacoes = append(cotacoes, c)
 	}
 	if len(cotacoes) == 0 {
 		return nil, ErrSemCotacao
 	}
 	slices.SortStableFunc(cotacoes, func(a, b Cotacao) int { return a.Centavos - b.Centavos })
 	return cotacoes, nil
 }
```

```diff frete/cotar_test.go
@@ -0,0 +1,55 @@
+package frete
+
+import (
+	"context"
+	"errors"
+	"slices"
+	"testing"
+	"testing/synctest"
+	"time"
+)
+
+type falsa struct {
+	nome     string
+	centavos int
+	demora   time.Duration
+	erro     error
+}
+
+func (f falsa) Nome() string { return f.nome }
+
+func (f falsa) Cotar(ctx context.Context, _ Pacote) (Cotacao, error) {
+	select {
+	case <-time.After(f.demora):
+		return Cotacao{f.nome, f.centavos}, f.erro
+	case <-ctx.Done():
+		return Cotacao{}, ctx.Err()
+	}
+}
+
+func TestPerguntaATodasAoMesmoTempo(t *testing.T) {
+	synctest.Test(t, func(t *testing.T) {
+		inicio := time.Now()
+		cs, err := Cotar(t.Context(), []Transportadora{
+			falsa{nome: "a", centavos: 3000, demora: time.Second},
+			falsa{nome: "b", centavos: 2000, demora: time.Second},
+			falsa{nome: "lenta", centavos: 100, demora: time.Minute},
+			falsa{nome: "quebrada", erro: errors.New("500")},
+		}, Pacote{})
+		if err != nil || !slices.Equal(cs, []Cotacao{{"b", 2000}, {"a", 3000}}) {
+			t.Fatalf("veio %v, %v", cs, err)
+		}
+		if levou := time.Since(inicio); levou != prazo {
+			t.Fatalf("levou %v", levou)
+		}
+	})
+}
+
+func TestNinguemResponde(t *testing.T) {
+	synctest.Test(t, func(t *testing.T) {
+		_, err := Cotar(t.Context(), []Transportadora{falsa{nome: "lenta", demora: time.Minute}}, Pacote{})
+		if !errors.Is(err, ErrSemCotacao) {
+			t.Fatalf("veio %v", err)
+		}
+	})
+}
```

## Achados

### sugestão: Um panic agora derruba o processo
> grupo.Go(func() {

Antes, tudo rodava na goroutine do pedido HTTP, e o servidor do Go segura um `panic` ali: só aquele pedido falhava. Em uma goroutine nova, ninguém segura, e o serviço inteiro cai. Se alguma transportadora interpreta respostas esquisitas, vale um `recover` que vire erro. Não há sinal de que isso aconteça hoje.

### sugestão: O prazo esgotado parece um erro qualquer
> slog.Warn("cotação falhou", "transportadora", t.Nome(), "erro", err)

Com o prazo novo, uma transportadora que passe de 2 segundos some da lista todos os dias, e só um aviso no log conta isso. Uma contagem por transportadora, separando prazo de erro, mostra se os 2 segundos estão custando vendas.

## Iscas

### A variável do laço dentro da goroutine
> for i, t := range ts {

Era o defeito mais famoso de Go: todas as goroutines viam o último valor. Desde a versão 1.22, cada volta tem as suas próprias variáveis. O que vale é a linha `go` do `go.mod`, e aqui ela já era 1.24.

### Várias goroutines gravam sem trava
> respostas[i] = &c

Cada uma grava só na sua posição, o tamanho da lista não muda, e a leitura só começa depois do `Wait`. Isso basta, e o `-race` concorda. Com `append` em uma lista comum, aí sim haveria corrida.

### O Wait não tem prazo
> grupo.Wait()

Se uma transportadora ignorasse o `ctx`, ele esperaria para sempre. A interface diz que elas param quando o `ctx` termina, e são chamadas HTTP, que respeitam isso. Sair sem esperar seria pior: deixaria goroutines soltas a cada pedido.

### Testes que esperam um minuto
> falsa{nome: "lenta", centavos: 100, demora: time.Minute},

Dentro de `synctest.Test`, o relógio é simulado e pula para a frente quando todas as goroutines estão esperando. O teste termina em milissegundos e ainda pode exigir o tempo exato.
