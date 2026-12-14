# Makefile do ARA 448 Coral — comentários e documentação inline em TypeScript.
# Node 22+ com type stripping nativo: sem build, sem dependências.

.PHONY: build test demo grafico serve clean

build:
	./bin/ara448 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara448 demo

grafico:
	./bin/ara448 grafico > assets/grafico.svg

serve:
	./bin/ara448 serve

clean:
	rm -rf node_modules dist
