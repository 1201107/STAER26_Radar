# STAER26 Radar

Aplicação web que mostra em tempo real o tráfego aéreo recebido por ADS-B, com fichas técnicas em 3D das aeronaves e páginas de aeroporto.

## Funcionalidades

### Mapa em tempo real

- Lista e mapa atualizados por WebSocket (o recetor é lido a cada 5 s)
- Ícones orientados pelo rumo e coloridos pela razão vertical (verde sobe, vermelho desce, cinzento nivelado ou sem dados)
- Rastos das posições anteriores (até 100 por aeronave), com cor configurável
- Filtros por companhia, país de registo, classificação e aeroporto de origem ou destino
- Pin para acrescentar aeronaves do [adsb.lol](https://adsb.lol/) num raio de 250 milhas náuticas, sem duplicar as do recetor
- Estado do adsb.lol junto ao mapa: aeronaves mostradas, pedidos feitos e tempo até nova tentativa
- Com o separador do mapa escondido há mais de 5 minutos, o pin deixa de gastar pedidos até deixar de estar em background
- Aeronaves ainda sem posição marcadas na lista como `no position` (aparecem no mapa quando a posição chegar)
- Detalhes da aeronave: dados em direto, matrícula, tipo, operador e fotografia
- Rota com origem e destino, desenhada em círculo máximo, com aviso quando a aeronave está longe do percurso

### Alertas de emergência

Os códigos de transponder 7500 (interferência ilícita), 7600 (falha de rádio) e 7700 (emergência geral) mostram uma faixa vermelha por cima do mapa, um anel no marcador e destaque na lista. Estas aeronaves nunca são escondidas pelos filtros. Os códigos estão em `frontend/src/data/emergency-codes.json`. Um código pode resultar de um erro ou de um teste, por isso não é prova de um incidente.

### Ficha técnica da aeronave (`/aircraft.html`)

- Modelo 3D gerado a partir das dimensões, para 34 códigos ICAO
- Vista em corte, componentes clicáveis e camadas de sistemas (hidráulico, combustível, elétrico e ar)
- Fases de voo animadas (flaps, slats, spoilers e trem), incluindo uma estimativa a partir dos dados em direto
- Motor em corte
- Especificações e desempenho, com os limites certificados pela EASA em 31 modelos (sem ficha para B772, AT76 e CRJ9)

A lista completa dos modelos e dos dados está em [`docs/FICHAS.md`](docs/FICHAS.md).

### Página de aeroporto (`/airport.html?code=LPPT`)

- Pistas à escala e sobre o mapa, com vento de frente, de cauda e cruzado
- Pista provável em uso, calculada apenas pelo vento
- Direção, elevação, soleira deslocada e inclinação por cabeceira
- METAR descodificado, TAF por períodos, humidade, altitude de densidade e nascer e pôr do sol
- Comparação do comprimento da pista com as distâncias de descolagem e aterragem de um avião
- Aeronaves vistas pelo radar perto do aeroporto ou com rota de ou para ele
- Aeroportos alternativos mais próximos, frequências e ajudas à navegação

A página aceita códigos ICAO ou IATA. O tráfego em direto, na ficha e no aeroporto, só aparece com o separador do mapa aberto no mesmo browser.

## Capturas de ecrã

As imagens ficam na pasta [`photos/`](photos/).

### Mapa em tempo real

**Mapa e lista de aeronaves, com rastos**

![Mapa e lista de aeronaves, com rastos](photos/mapa.png)

**Filtros**

![Filtros](photos/filtros.png)

**Pin do adsb.lol**

![Pin do adsb.lol](photos/pin-adsblol.png)

**Detalhes da aeronave**

![Detalhes da aeronave](photos/detalhes-aviao.png)

**Rota**

![Rota](photos/rota.png)

### Alertas

**Alerta de emergência**

![Alerta de emergência](photos/alertas.png)

### Ficha técnica

**Modelo 3D**

![Modelo 3D](photos/ficha-3d.png)

**Vista em corte**

![Vista em corte](photos/vista-corte.png)

**Sistemas**

![Sistemas](photos/sistemas.png)

**Fases de voo**

![Fases de voo (touchdown)](photos/fases-voo-touchdown.png)

![Fases de voo (climb)](photos/fases-voo-climb.png)

**Motor em corte**

![Motor em corte](photos/motor-corte.png)

**Especificações**

![Especificações](photos/especificacoes.png)

### Aeroportos

**Pistas e meteorologia**

![Pistas e meteorologia](photos/aeroporto-meteo.png)

**Cabeceiras e comparação**

![Cabeceiras e comparação](photos/aeroporto-pistas.png)

**Mapa e tráfego**

![Mapa e tráfego](photos/aeroporto-trafego.png)

**Alternativos e frequências**

![Alternativos e frequências](photos/aeroporto-frequencias.png)

## Arquitetura

```mermaid
flowchart LR
    D[dump1090] -->|posições| B[Backend FastAPI :8000]
    L[adsb.lol] -->|posições à volta do pin| B
    A[adsbdb] -->|aeronaves e rotas  | B
    P[images] -->|fotografias das aeronaves| B
    O[OurAirports] -->|aeroportos| B
    W[Aviation Weather Center] -->|METAR e TAF| B
    B -->|WebSocket e REST| F[Frontend React servido por nginx :5173]
    M[OpenStreetMap] -->|mapa| F
```

Tecnologias: Python 3.12, FastAPI, React, TypeScript, Vite, Leaflet, three.js, nginx, Docker Compose.

## Arranque rápido

Requisitos: Docker com o plugin Compose e acesso à Internet.

```bash
git clone https://github.com/1201107/STAER26_Radar.git
cd STAER26_Radar
docker compose up -d --build
```

- Aplicação: http://localhost:5173
- Documentação da API: http://localhost:8000/docs

## Configuração

Com Docker Compose, as variáveis do backend podem ser definidas num ficheiro `.env` na raiz..

| Variável | Por omissão | Descrição |
|---|---|---|
| `DUMP1090_URL` | `https://ads-b.jcboliveira.xyz/dump1090/data` | Recetor dump1090 |
| `ADSBLOL_API_KEY` | vazio | Chave do adsb.lol (opcional) |
| `ADSBLOL_INTERVAL` | `40` | Segundos entre pedidos ao adsb.lol |
| `ADSBLOL_ENABLED` | `true` | `false` desliga o adsb.lol |
| `ADSBDB_INTERVAL` | `0.5` | Segundos entre consultas ao adsbdb para os filtros |

O adsb.lol limita o número de pedidos por dia, e a chave aumenta esse limite. Sem chave são cerca de 500, que a um pedido cada 40 s dão perto de 5h30 com o pin ativo. Quando o limite se esgota, o mapa mostra quando volta a tentar: o tempo indicado pelo adsb.lol ou, sem indicação, 10 minutos, a duplicar até 1 hora.

No Docker Compose, o nginx do frontend reencaminha `/api` (incluindo o WebSocket) para o backend; a configuração está em `frontend/nginx.conf`. No desenvolvimento sem Docker, `VITE_API_PROXY_TARGET` define o endereço do backend (por omissão `http://localhost:8000`).

## APIs externas

| Serviço | Para quê | Endereço | Quando é chamado |
|---|---|---|---|
| dump1090 | Posições do recetor | `{DUMP1090_URL}/aircraft.json` | A cada 5 s |
| adsb.lol | Posições adicionais | `https://api.adsb.lol/v2/point/{lat}/{lon}/250` | Só com o pin colocado, no máximo uma vez por intervalo e por zona |
| adsbdb | Aeronave e rota | `https://api.adsbdb.com/v0/aircraft/{hex}` e `/callsign/{callsign}` | Na seleção (cache de 1 h) e para os filtros (cache de 6 h) |
| images | Imagem da aeronave | Endereço indicado pelo adsbdb | Na seleção, guardada em disco |
| OurAirports | Aeroportos, pistas, frequências e ajudas | `https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/*.csv` | No primeiro pedido, renovado após 30 dias |
| Aviation Weather Center | METAR e TAF | `https://aviationweather.gov/api/data/metar` e `/taf` | Na página de aeroporto, cache de 5 min |
| OpenStreetMap | Mapa de fundo | `https://{s}.tile.openstreetmap.org` | Pelo browser |

As especificações das aeronaves e dos motores estão em ficheiros JSON no repositório e não são pedidas a nenhuma API. Vêm sobretudo da Wikipedia em inglês e das fichas de certificação da EASA. Os valores marcados com `*` não foram confirmados. Os valores de `performance.json` não têm essa marca, por isso devem ser vistos como indicativos.

## Dados em JSON

Estão em `frontend/src/data/`. Para corrigir um valor ou acrescentar informação não é preciso alterar o código, só reconstruir o frontend.

| Ficheiro | Conteúdo |
|---|---|
| `aircraft.json` | Dimensões, pesos, lugares, alcance e forma do modelo 3D, por código ICAO |
| `families.json` | Notas de engenharia e fonte de cada família |
| `performance.json` | Teto, combustível, carga e distâncias de descolagem e aterragem |
| `certified.json` | Limites certificados pela EASA e ligação à ficha |
| `tech.json` | Sistemas, materiais e lugares por fila de cada família |
| `engines.json` | Motores e que aeronaves os usam |
| `engine-stages.json` | Andares de compressor e turbina de cada motor |
| `components.json` | Textos dos componentes |
| `flight-phases.json` | Fases de voo e posição das superfícies e do trem |
| `weather.json` | Traduções do METAR e do TAF e tipos de piso das pistas |
| `aircraft-categories.json` | Categorias ADS-B usadas nos filtros |
| `emergency-codes.json` | Códigos de transponder de emergência |

No `aircraft.json`, os campos listados em `unverified` aparecem com `*`.

Para acrescentar um modelo de uma família existente:

1. Acrescenta a entrada em `aircraft.json`, com a `family` respetiva.
2. Junta, se os tiveres, os dados em `performance.json`, `certified.json` e os motores em `engines.json`.
3. Corre `python3 docs/gerar_fichas.py` para atualizar a documentação.

Uma família nova precisa também de entradas em `families.json` e `tech.json` e de alterações no código do modelo 3D (por exemplo, `systems.ts` e `gear.ts`). A geometria dos modelos 3D e os limiares de cálculo continuam no código.

## API do backend

| Método | Caminho | Descrição |
|---|---|---|
| GET | `/api/` | Estado da API |
| WS | `/api/ws/aircraft` | Aeronaves, histórico, última leitura e erros. Aceita a posição do pin |
| GET | `/api/aircraft/{hex}/details` | Dados da aeronave |
| GET | `/api/aircraft/{hex}/image` | Fotografia |
| GET | `/api/flights/{callsign}` | Companhia, origem e destino |
| GET | `/api/airports/{code}` | Aeroporto, pistas, frequências, ajudas e alternativos |
| GET | `/api/airports/{code}/weather` | METAR e TAF |
| GET | `/api/healthy-api` | Estado do dump1090, adsbdb e fotografias |

Para colocar o pin, o cliente envia pelo WebSocket `{"type": "pin", "lat": 41.1, "lon": -8.6}`. Com `lat` e `lon` a `null`, o pin é removido.

## Desenvolvimento sem Docker

Backend (Python 3.12):

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Frontend (Node 22), noutro terminal:

```bash
cd frontend
npm ci
npm run dev
```

## Testes

```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
pytest

cd ../frontend
npm run build
```

## Estrutura

```
backend/
  api/routes.py          endpoints REST e WebSocket
  services/              dump1090, adsb.lol, adsbdb, aeroportos, imagens e histórico
  tests/                 testes do backend
  data/                  fotografias e dados de aeroportos descarregados
  main.py                arranque da aplicação
frontend/
  index.html             mapa
  aircraft.html          ficha técnica
  airport.html           página de aeroporto
  src/components/        mapa, lista, filtros e detalhes
  src/aircraft-page/     ficha técnica e modelos 3D
  src/airport-page/      página de aeroporto
  src/services/          chamadas à API e cálculos comuns
  src/data/              dados em JSON
docs/                    fichas das aeronaves e o script que as gera
photos/                  capturas de ecrã
docker-compose.yaml
```

## Fontes e licenças

- Posições adicionais: [adsb.lol](https://adsb.lol/) (ODbL)
- Metadados e rotas: [adsbdb](https://www.adsbdb.com/)
- Aeroportos: [OurAirports](https://ourairports.com/data/) (domínio público)
- Meteorologia: [Aviation Weather Center](https://aviationweather.gov/data/api/) (NOAA)
- Mapa: © contribuidores do [OpenStreetMap](https://www.openstreetmap.org/copyright)

## Limitações

- **Não serve para navegação nem para planeamento de voo.**
- As rotas são associadas pelo indicativo de chamada e podem estar erradas.
- Os modelos 3D são esquemáticos.
- Os dados de aeroportos são mantidos pela comunidade e podem estar incompletos.
- O histórico é guardado em memória e perde-se quando o backend reinicia.
- O histórico só é registado enquanto há uma página do mapa ligada, e uma aeronave sem dados há 10 minutos é esquecida.
- O nginx serve a aplicação por HTTP, sem HTTPS.
- Depois de alterar o frontend é preciso reconstruir a imagem (`docker compose up -d --build`).
- A API não tem autenticação.
