# STAER26 Radar

Aplicação web que mostra em tempo real o tráfego aéreo recebido por ADS-B: posição num mapa, rasto, rota e fotografia de cada aeronave.

## Funcionalidades

- Lista e mapa de aeronaves atualizados por WebSocket (dados lidos a cada 5 s)
- Ícones orientados pelo rumo e coloridos pela razão vertical (verde sobe, vermelho desce, cinzento nivelado ou sem dados)
- Rastos das posições anteriores (até 100 por aeronave), com cor configurável
- Detalhes da aeronave: matrícula, tipo, fabricante, operador e fotografia
- Companhia aérea, aeroporto de origem e de destino

## Arquitetura

```mermaid
flowchart LR
    D[dump1090] -->|HTTP, 5 s| B[Backend FastAPI :8000]
    A[adsbdb.com] --> B
    I[Servidor de fotografias] --> B
    B -->|WebSocket e REST| F[Frontend React + Leaflet :5173]
    F --> O[OpenStreetMap]
```

Tecnologias: Python 3.12, FastAPI, React, TypeScript, Vite, Leaflet, Docker Compose.

## Arranque rápido

Requisitos: Docker com o plugin Compose e acesso à Internet.

```bash
git clone https://github.com/1201107/STAER26_Radar.git
cd STAER26_Radar
docker compose up --build
```

- Aplicação: http://localhost:5173
- Documentação da API: http://localhost:8000/docs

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

A variável `VITE_API_PROXY_TARGET` define o endereço do backend (por omissão `http://localhost:8000`).

## API

| Método | Caminho | Descrição |
|---|---|---|
| GET | `/api/` | Estado da API |
| WS | `/api/ws/aircraft` | Aeronaves, histórico, data da última leitura e último erro |
| GET | `/api/aircraft/{hex}/details` | Dados da aeronave |
| GET | `/api/aircraft/{hex}/image` | Fotografia (guardada em cache em disco) |
| GET | `/api/flights/{callsign}` | Companhia, origem e destino |
| GET | `/api/healthy-api` | Estado das dependências externas |

## Estrutura

```
backend/
  api/routes.py     endpoints REST e WebSocket
  services/         dump1090, adsbdb, imagens e histórico
  docs/             fontes e campos dos dados
  main.py           arranque da aplicação
frontend/
  src/components/   mapa, lista e detalhes
  src/services/     chamadas à API
docker-compose.yaml
```

## Fontes de dados

- Recetor dump1090: `https://ads-b.jcboliveira.xyz/dump1090/data`
- Metadados e rotas: [adsbdb.com](https://www.adsbdb.com/)
- Mapa: © contribuidores do [OpenStreetMap](https://www.openstreetmap.org/copyright)

## Limitações

- O histórico é guardado em memória e perde-se quando o backend reinicia.
- O frontend corre com o servidor de desenvolvimento do Vite, que não serve para produção.
- A API não tem autenticação.
