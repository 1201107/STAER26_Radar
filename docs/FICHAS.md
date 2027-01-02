# Fichas técnicas das aeronaves

> Ficheiro gerado por `docs/gerar_fichas.py`. Não o edites à mão: corrige o JSON e volta a gerar.

34 modelos em 17 famílias, com 31 motores. Os textos técnicos estão em inglês, como aparecem na aplicação.

## Grau de confirmação dos dados

- `*` indica um valor que não foi confirmado numa fonte.
- `(EASA)` indica um limite retirado da ficha de certificação da EASA.
- Sistemas e materiais: 64 de 110 entradas vêm de conhecimento geral, sem confirmação.
- Andares dos motores: 15 de 31 sem confirmação.

## Resumo

| Código | Modelo | Família | Ficha EASA | Campos por confirmar |
|---|---|---|---|---|
| A319 | Airbus A319 | Airbus A320 family | sim | 0 |
| A320 | Airbus A320 | Airbus A320 family | sim | 0 |
| A321 | Airbus A321 | Airbus A320 family | sim | 0 |
| A20N | Airbus A320neo | Airbus A320 family | sim | 1 |
| A21N | Airbus A321neo | Airbus A320 family | sim | 0 |
| B737 | Boeing 737-700 | Boeing 737 Next Generation | sim | 3 |
| B738 | Boeing 737-800 | Boeing 737 Next Generation | sim | 3 |
| B739 | Boeing 737-900ER | Boeing 737 Next Generation | sim | 3 |
| B38M | Boeing 737 MAX 8 | Boeing 737 MAX | sim | 0 |
| B39M | Boeing 737 MAX 9 | Boeing 737 MAX | sim | 0 |
| A332 | Airbus A330-200 | Airbus A330 | sim | 0 |
| A333 | Airbus A330-300 | Airbus A330 | sim | 0 |
| A339 | Airbus A330-900 | Airbus A330 | sim | 2 |
| A359 | Airbus A350-900 | Airbus A350 | sim | 0 |
| A35K | Airbus A350-1000 | Airbus A350 | sim | 0 |
| A388 | Airbus A380-800 | Airbus A380 | sim | 1 |
| B788 | Boeing 787-8 | Boeing 787 Dreamliner | sim | 2 |
| B789 | Boeing 787-9 | Boeing 787 Dreamliner | sim | 1 |
| B78X | Boeing 787-10 | Boeing 787 Dreamliner | sim | 1 |
| B772 | Boeing 777-200ER | Boeing 777 | não | 0 |
| B77W | Boeing 777-300ER | Boeing 777 | sim | 0 |
| B744 | Boeing 747-400 | Boeing 747 | sim | 0 |
| B748 | Boeing 747-8 | Boeing 747 | sim | 1 |
| B752 | Boeing 757-200 | Boeing 757 | sim | 0 |
| B763 | Boeing 767-300ER | Boeing 767 | sim | 0 |
| E190 | Embraer E190 | Embraer E-Jet | sim | 0 |
| E195 | Embraer E195 | Embraer E-Jet | sim | 0 |
| E290 | Embraer E190-E2 | Embraer E-Jet E2 | sim | 0 |
| E295 | Embraer E195-E2 | Embraer E-Jet E2 | sim | 1 |
| AT76 | ATR 72-600 | ATR 72 | não | 1 |
| DH8D | Dash 8 Q400 | De Havilland Canada Dash 8 Q400 | sim | 0 |
| CRJ9 | Bombardier CRJ900 | Bombardier CRJ900 | não | 0 |
| BCS1 | Airbus A220-100 | Airbus A220 | sim | 1 |
| BCS3 | Airbus A220-300 | Airbus A220 | sim | 1 |

## Boeing 747

Modelos: B744, B748. Fonte: <https://en.wikipedia.org/wiki/747-400>

- **Wing:** Highly swept wing (about 37°) for fast cruise. The 747-8 has a new wing with raked tips.
- **Structure:** Partial upper deck in the hump, a result of the raised cockpit that allows nose cargo loading on freighters.
- **Controls:** Hydraulic controls with four independent systems.
- **Engines:** Four underwing turbofans. The 747-8 uses the GEnx-2B.

### B744: Boeing 747-400

| Característica | Valor |
|---|---|
| Comprimento | 70.66 m |
| Envergadura | 64.44 m |
| Altura | 19.41 m |
| Área da asa | 525 m² |
| Largura da fuselagem | 6.5 m |
| Peso máximo à descolagem | 396.9 t |
| Lugares | 416 typical |
| Cruzeiro | Mach 0.855 |
| Alcance | 13490 km |
| Primeiro voo | 1988 |
| Altitude máxima | 45100 ft (EASA) |
| Velocidade máxima | Mach 0.92 (EASA) |
| Combustível | 216,840 L |
| Limite certificado de passageiros | 660 (EASA) |
| Distância de descolagem | 2955 m |
| Distância de aterragem | 2175 m |

Motores: Pratt & Whitney PW4000-94, General Electric CF6-80C2, Rolls-Royce RB211-524G/H.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7250/en>

### B748: Boeing 747-8

| Característica | Valor |
|---|---|
| Comprimento | 76.25 m |
| Envergadura | 68.4 m |
| Altura | 19.4 m \* |
| Área da asa | 554 m² |
| Largura da fuselagem | 6.5 m |
| Peso máximo à descolagem | 447.7 t |
| Lugares | 467 typical |
| Cruzeiro | Mach 0.855 |
| Alcance | 14310 km |
| Primeiro voo | 2011 |
| Altitude máxima | 43100 ft (EASA) |
| Velocidade máxima | Mach 0.9 (EASA) |
| Combustível | 238,610 L |
| Limite certificado de passageiros | 605 (EASA) |
| Carga paga máxima | 76.1 t |

Motores: General Electric GEnx-2B.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7250/en>

Lugares por fila em económica: 10. Depósito central: sim. Depósito de compensação: sim.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Four redundant systems. |
| Electrical | One generator on each of the four engines. \* |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy with a partial upper deck. \* |
| Wing | Aluminium alloy multi-spar wing box. \* |
| Tail | Aluminium structure with some composite surfaces. \* |

## Boeing 757

Modelos: B752. Fonte: <https://en.wikipedia.org/wiki/B-757>

- **Wing:** Supercritical wing of modest sweep, with strong short-field performance.
- **Structure:** Single-aisle, with the 707/737 fuselage width and tall landing gear.
- **Controls:** Conventional hydraulic controls; two-crew glass cockpit shared with the 767.
- **Engines:** Two Rolls-Royce RB211 or Pratt & Whitney PW2000 turbofans.

### B752: Boeing 757-200

| Característica | Valor |
|---|---|
| Comprimento | 47.3 m |
| Envergadura | 38 m |
| Altura | 13.6 m |
| Área da asa | 185.25 m² |
| Largura da fuselagem | 3.76 m |
| Peso máximo à descolagem | 115.7 t |
| Lugares | 200 typical, 239 max |
| Cruzeiro | Mach 0.80 |
| Alcance | 7250 km |
| Primeiro voo | 1982 |
| Altitude máxima | 42000 ft (EASA) |
| Velocidade máxima | Mach 0.86 |
| Combustível | 43,490 L |
| Carga paga máxima | 25.9 t |
| Distância de descolagem | 2070 m |

Motores: Rolls-Royce RB211-535E4, Pratt & Whitney PW2000.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7246/en>

Lugares por fila em económica: 6. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Three systems: one per engine and one with electric pumps. |
| Emergency power | Ram air turbine for the essential controls. |
| Spoilers | Basic fly-by-wire. |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Wing | Aluminium with carbon-fibre surfaces. |
| Fairings | Kevlar fairings and access panels. |
| Interior | Honeycomb sandwich panels and bins. |

## Boeing 767

Modelos: B763. Fonte: <https://en.wikipedia.org/wiki/B767>

- **Wing:** Thick supercritical wing with about 31° sweep.
- **Structure:** Twin-aisle with a narrow wide-body fuselage, seven abreast.
- **Controls:** Conventional hydraulic controls; cockpit rating shared with the 757.
- **Engines:** Two CF6, PW4000 or RB211 turbofans.

### B763: Boeing 767-300ER

| Característica | Valor |
|---|---|
| Comprimento | 54.94 m |
| Envergadura | 47.57 m |
| Altura | 16.03 m |
| Área da asa | 283.3 m² |
| Largura da fuselagem | 5.03 m |
| Peso máximo à descolagem | 186.9 t |
| Lugares | 218 typical |
| Cruzeiro | Mach 0.80 |
| Alcance | 11070 km |
| Primeiro voo | 1986 |
| Altitude máxima | 43100 ft (EASA) |
| Velocidade máxima | Mach 0.86 |
| Combustível | 91,380 L |
| Limite certificado de passageiros | 351 (EASA) |
| Carga paga máxima | 43.8 t |
| Distância de descolagem | 2650 m |

Motores: General Electric CF6-80C2, Pratt & Whitney PW4000-94, Rolls-Royce RB211-524G/H.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7454/en>

Lugares por fila em económica: 7. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Three independent systems. \* |
| Commonality | Auxiliary power, electrical and hydraulic parts shared with the 757. |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Wing | Aluminium with carbon-fibre surfaces. |
| Fairings | Kevlar fairings and access panels. |

## Boeing 777

Modelos: B772, B77W. Fonte: <https://en.wikipedia.org/wiki/777-200>

- **Wing:** Large aluminium wing; the 300ER adds raked wingtips.
- **Structure:** Wide circular fuselage and six-wheel main landing gear bogies.
- **Controls:** Boeing's first fly-by-wire airliner, keeping a conventional yoke.
- **Engines:** Two very large turbofans. The 300ER uses only the GE90-115B.

### B772: Boeing 777-200ER

| Característica | Valor |
|---|---|
| Comprimento | 63.73 m |
| Envergadura | 60.93 m |
| Altura | 18.5 m |
| Área da asa | 427.8 m² |
| Largura da fuselagem | 6.2 m |
| Peso máximo à descolagem | 297.6 t |
| Lugares | 301 typical |
| Cruzeiro | Mach 0.84 |
| Alcance | 13084 km |
| Primeiro voo | 1996 |
| Combustível | 171,171 L |
| Distância de descolagem | 3380 m |

Motores: General Electric GE90-94B, Pratt & Whitney PW4000-112, Rolls-Royce Trent 800.

### B77W: Boeing 777-300ER

| Característica | Valor |
|---|---|
| Comprimento | 73.86 m |
| Envergadura | 64.8 m |
| Altura | 18.5 m |
| Área da asa | 436.8 m² |
| Largura da fuselagem | 6.2 m |
| Peso máximo à descolagem | 351.5 t |
| Lugares | 365 typical |
| Cruzeiro | Mach 0.84 |
| Alcance | 13650 km |
| Primeiro voo | 2003 |
| Altitude máxima | 43100 ft (EASA) |
| Combustível | 181,283 L |
| Limite certificado de passageiros | 550 (EASA) |
| Distância de descolagem | 3050 m |

Motores: General Electric GE90-115B.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7521/en>

Lugares por fila em económica: 10. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Three redundant systems; one is enough for landing. |
| Emergency power | Ram air turbine. |
| Flight controls | Digital fly-by-wire with yokes and a mechanical backup. |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy. \* |
| Wing | Aluminium alloy wing box. \* |
| Composites | About 9% of structure weight: cabin floor, rudder and stabilisers. |

## Boeing 787 Dreamliner

Modelos: B788, B789, B78X. Fonte: <https://en.wikipedia.org/wiki/B787>

- **Wing:** Composite wing with raked tips that bends noticeably upwards in flight.
- **Structure:** About half composite by weight, with one-piece fuselage barrel sections. Allows higher cabin pressure and humidity.
- **Controls:** Fly-by-wire. Largely electric systems replace engine bleed air.
- **Engines:** Two GE GEnx or Rolls-Royce Trent 1000 turbofans with chevron nacelles.

### B788: Boeing 787-8

| Característica | Valor |
|---|---|
| Comprimento | 57 m |
| Envergadura | 60.12 m |
| Altura | 16.92 m \* |
| Área da asa | 377 m² \* |
| Largura da fuselagem | 5.77 m |
| Peso máximo à descolagem | 227.9 t |
| Lugares | 248 typical |
| Cruzeiro | Mach 0.85 |
| Alcance | 13529 km |
| Primeiro voo | 2009 |
| Altitude máxima | 43100 ft (EASA) |
| Velocidade máxima | Mach 0.9 (EASA) |
| Combustível | 126,200 L (EASA) |
| Limite certificado de passageiros | 381 (EASA) |
| Carga paga máxima | 41.1 t |
| Distância de descolagem | 2600 m |

Motores: General Electric GEnx-1B, Rolls-Royce Trent 1000.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7302/en>

### B789: Boeing 787-9

| Característica | Valor |
|---|---|
| Comprimento | 63 m |
| Envergadura | 60.12 m |
| Altura | 17.09 m |
| Área da asa | 377 m² \* |
| Largura da fuselagem | 5.77 m |
| Peso máximo à descolagem | 259.2 t |
| Lugares | 296 typical |
| Cruzeiro | Mach 0.85 |
| Alcance | 14010 km |
| Primeiro voo | 2013 |
| Altitude máxima | 43100 ft (EASA) |
| Velocidade máxima | Mach 0.9 (EASA) |
| Combustível | 126,350 L (EASA) |
| Limite certificado de passageiros | 420 (EASA) |
| Carga paga máxima | 53 t |
| Distância de descolagem | 2800 m |

Motores: General Electric GEnx-1B, Rolls-Royce Trent 1000.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7302/en>

### B78X: Boeing 787-10

| Característica | Valor |
|---|---|
| Comprimento | 68 m |
| Envergadura | 60.12 m |
| Altura | 17.02 m |
| Área da asa | 377 m² \* |
| Largura da fuselagem | 5.77 m |
| Peso máximo à descolagem | 260.4 t |
| Lugares | 336 typical |
| Cruzeiro | Mach 0.85 |
| Alcance | 11720 km |
| Primeiro voo | 2017 |
| Altitude máxima | 41100 ft (EASA) |
| Velocidade máxima | Mach 0.9 (EASA) |
| Combustível | 126,350 L (EASA) |
| Limite certificado de passageiros | 440 (EASA) |
| Carga paga máxima | 57.3 t |
| Distância de descolagem | 2800 m |

Motores: General Electric GEnx-1B, Rolls-Royce Trent 1000.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7302/en>

Lugares por fila em económica: 9. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Architecture | Bleedless: electric compressors replace engine bleed air; 1.45 MW of generators. |
| Hydraulics | Four of the six hydraulic pumps are electric. |
| Pressurisation | Cabin altitude of 6,000 ft. |
| Ice protection | Electric heater mats on the wing slats. |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| By weight | 50% composite, 20% aluminium, 15% titanium, 10% steel, 5% other. |
| By volume | About 80% composite. |
| Fuselage | One-piece composite barrel sections. \* |
| Wing and tail | Carbon-fibre composite. \* |

## Airbus A320 family

Modelos: A319, A320, A321, A20N, A21N. Fonte: <https://en.wikipedia.org/wiki/A320>

- **Wing:** Thin, fairly high aspect ratio wing with about 25° sweep. Sharklets (standard on neo) cut induced drag at the tip.
- **Structure:** Aluminium alloy fuselage with a wider cross-section than the 737. The tail is mostly composite.
- **Controls:** First airliner with digital fly-by-wire: side-sticks and flight envelope protection.
- **Engines:** Two underwing turbofans. ceo: CFM56 or IAE V2500. neo: CFM LEAP-1A or Pratt & Whitney PW1100G geared turbofan.

### A319: Airbus A319

| Característica | Valor |
|---|---|
| Comprimento | 33.84 m |
| Envergadura | 35.8 m |
| Altura | 11.76 m |
| Área da asa | 124 m² |
| Largura da fuselagem | 3.95 m |
| Peso máximo à descolagem | 75.5 t |
| Lugares | 124 typical, 156 max |
| Cruzeiro | Mach 0.78 |
| Alcance | 6940 km |
| Primeiro voo | 1995 |
| Altitude máxima | 39100 ft (EASA) |
| Velocidade máxima | Mach 0.82 (EASA) |
| Combustível | 23,859 L (wing and centre tanks, ceo) (EASA) |
| Limite certificado de passageiros | 160 (EASA) |
| Carga paga máxima | 17.7 t |
| Distância de descolagem | 1850 m |
| Distância de aterragem | 1360 m |

Motores: CFM56-5B, IAE V2500-A5.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/16507/en>

### A320: Airbus A320

| Característica | Valor |
|---|---|
| Comprimento | 37.57 m |
| Envergadura | 35.8 m |
| Altura | 11.76 m |
| Área da asa | 124 m² |
| Largura da fuselagem | 3.95 m |
| Peso máximo à descolagem | 78 t |
| Lugares | 150 typical, 186 max |
| Cruzeiro | Mach 0.78 |
| Alcance | 6200 km |
| Primeiro voo | 1987 |
| Altitude máxima | 39100 ft (EASA) |
| Velocidade máxima | Mach 0.82 (EASA) |
| Combustível | 23,859 L (wing and centre tanks, ceo) (EASA) |
| Limite certificado de passageiros | 195 (EASA) |
| Carga paga máxima | 19.9 t |
| Distância de descolagem | 2100 m |
| Distância de aterragem | 1500 m |

Motores: CFM56-5B, IAE V2500-A5.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/16507/en>

### A321: Airbus A321

| Característica | Valor |
|---|---|
| Comprimento | 44.51 m |
| Envergadura | 35.8 m |
| Altura | 11.76 m |
| Área da asa | 128 m² |
| Largura da fuselagem | 3.95 m |
| Peso máximo à descolagem | 93.5 t |
| Lugares | 185 typical, 230 max |
| Cruzeiro | Mach 0.78 |
| Alcance | 5900 km |
| Primeiro voo | 1993 |
| Altitude máxima | 39100 ft (EASA) |
| Velocidade máxima | Mach 0.82 (EASA) |
| Combustível | 23,700 L (three tanks, ceo) (EASA) |
| Limite certificado de passageiros | 230 (EASA) |
| Carga paga máxima | 25.3 t |

Motores: CFM56-5B, IAE V2500-A5.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/16507/en>

### A20N: Airbus A320neo

| Característica | Valor |
|---|---|
| Comprimento | 37.57 m |
| Envergadura | 35.8 m |
| Altura | 11.76 m |
| Área da asa | 124 m² \* |
| Largura da fuselagem | 3.95 m |
| Peso máximo à descolagem | 79 t |
| Lugares | 150 to 194 |
| Cruzeiro | Mach 0.78 |
| Alcance | 6300 km |
| Primeiro voo | 2014 |
| Altitude máxima | 39100 ft (EASA) |
| Velocidade máxima | Mach 0.82 (EASA) |
| Combustível | 23,725 L (up to 30,001 L with extra tanks) (EASA) |
| Limite certificado de passageiros | 195 (EASA) |

Motores: CFM LEAP-1A, Pratt & Whitney PW1100G.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/16507/en>

### A21N: Airbus A321neo

| Característica | Valor |
|---|---|
| Comprimento | 44.51 m |
| Envergadura | 35.8 m |
| Altura | 11.76 m |
| Área da asa | 128 m² |
| Largura da fuselagem | 3.95 m |
| Peso máximo à descolagem | 97 t |
| Lugares | 180 to 244 |
| Cruzeiro | Mach 0.78 |
| Alcance | 7400 km |
| Primeiro voo | 2016 |
| Altitude máxima | 39100 ft (EASA) |
| Velocidade máxima | Mach 0.82 (EASA) |
| Combustível | 23,580 L (three tanks) (EASA) |
| Limite certificado de passageiros | 244 (EASA) |

Motores: CFM LEAP-1A, Pratt & Whitney PW1100G.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/16507/en>

Lugares por fila em económica: 6. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Three independent systems (green, blue, yellow) at 3,000 psi, with a power transfer unit between green and yellow. \* |
| Electrical | One 90 kVA generator on each engine plus one on the APU; batteries as last resort. \* |
| Emergency power | Ram air turbine that pressurises the blue hydraulic system. \* |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |
| Ice protection | Hot bleed air on the outer leading edge slats; engine inlets also heated. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy frames, stringers and skin. \* |
| Wing | Aluminium alloy wing box with composite control surfaces. \* |
| Tail | Almost entirely composite. |

## Boeing 737 Next Generation

Modelos: B737, B738, B739. Fonte: <https://en.wikipedia.org/wiki/B738>

- **Wing:** New wing compared with earlier 737s, with more area and fuel. Blended or split winglets are common.
- **Structure:** Keeps the 737 fuselage cross-section and a low ground clearance, hence the flattened engine nacelles.
- **Controls:** Conventional cable and hydraulic controls with manual reversion.
- **Engines:** Two CFM56-7B high-bypass turbofans.

### B737: Boeing 737-700

| Característica | Valor |
|---|---|
| Comprimento | 33.63 m |
| Envergadura | 35.8 m |
| Altura | 12.5 m \* |
| Área da asa | 124.6 m² |
| Largura da fuselagem | 3.76 m |
| Peso máximo à descolagem | 70.1 t |
| Lugares | 126 typical, 148 max |
| Cruzeiro | Mach 0.785 \* |
| Alcance | 5570 km |
| Primeiro voo | 1997 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 |
| Combustível | 26,024 L (EASA) |
| Limite certificado de passageiros | 149 (EASA) |
| Distância de descolagem | 2042 m |
| Distância de aterragem | 1600 m \* |

Motores: CFM56-7B.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7297/en>

### B738: Boeing 737-800

| Característica | Valor |
|---|---|
| Comprimento | 39.47 m |
| Envergadura | 35.8 m |
| Altura | 12.5 m \* |
| Área da asa | 124.6 m² |
| Largura da fuselagem | 3.76 m |
| Peso máximo à descolagem | 79 t |
| Lugares | 162 typical, 184 max |
| Cruzeiro | Mach 0.785 \* |
| Alcance | 5436 km |
| Primeiro voo | 1997 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 |
| Combustível | 26,024 L (EASA) |
| Limite certificado de passageiros | 189 (EASA) |
| Distância de descolagem | 2316 m |
| Distância de aterragem | 1600 m \* |

Motores: CFM56-7B.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7297/en>

### B739: Boeing 737-900ER

| Característica | Valor |
|---|---|
| Comprimento | 42.11 m |
| Envergadura | 35.8 m |
| Altura | 12.5 m \* |
| Área da asa | 124.6 m² |
| Largura da fuselagem | 3.76 m |
| Peso máximo à descolagem | 85.1 t |
| Lugares | up to 220 |
| Cruzeiro | Mach 0.785 \* |
| Alcance | 5460 km |
| Primeiro voo | 2006 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 |
| Combustível | 29,666 L |
| Limite certificado de passageiros | 220 (EASA) |
| Distância de descolagem | 3000 m |
| Distância de aterragem | 1600 m \* |

Motores: CFM56-7B.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7297/en>

Lugares por fila em económica: 6. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Two main systems (A and B) and a standby system, at 3,000 psi. \* |
| Electrical | One generator on each engine and one on the APU. \* |
| Emergency power | No ram air turbine: batteries, and the flight controls can be flown manually. \* |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |
| Ice protection | Hot bleed air on the inner leading edge slats and engine inlets. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy semi-monocoque. \* |
| Wing | Aluminium alloy two-spar wing box. \* |
| Tail | Aluminium structure with composite surfaces. \* |

## Boeing 737 MAX

Modelos: B38M, B39M. Fonte: <https://en.wikipedia.org/wiki/B38M>

- **Wing:** 737NG wing with split-tip Advanced Technology winglets.
- **Structure:** Longer nose landing gear and engines moved forward and up to fit the larger fan.
- **Controls:** Conventional controls plus MCAS, redesigned after the 2018 and 2019 accidents.
- **Engines:** Two CFM LEAP-1B turbofans with a larger fan than the CFM56.

### B38M: Boeing 737 MAX 8

| Característica | Valor |
|---|---|
| Comprimento | 39.47 m |
| Envergadura | 35.92 m |
| Altura | 12.3 m |
| Área da asa | 127 m² |
| Largura da fuselagem | 3.76 m |
| Peso máximo à descolagem | 82.6 t |
| Lugares | 178 typical, 210 max |
| Cruzeiro | Mach 0.79 |
| Alcance | 6500 km |
| Primeiro voo | 2016 |
| Altitude máxima | 41000 ft (EASA) |
| Combustível | 25,817 L (EASA) |
| Limite certificado de passageiros | 189 (EASA) |
| Distância de descolagem | 2500 m |
| Distância de aterragem | 1500 m |

Motores: CFM LEAP-1B.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7297/en>

### B39M: Boeing 737 MAX 9

| Característica | Valor |
|---|---|
| Comprimento | 42.16 m |
| Envergadura | 35.92 m |
| Altura | 12.3 m |
| Área da asa | 127 m² |
| Largura da fuselagem | 3.76 m |
| Peso máximo à descolagem | 88.3 t |
| Lugares | 193 typical, 220 max |
| Cruzeiro | Mach 0.79 |
| Alcance | 6100 km |
| Primeiro voo | 2017 |
| Altitude máxima | 41000 ft (EASA) |
| Combustível | 25,817 L (EASA) |
| Limite certificado de passageiros | 220 (EASA) |
| Distância de descolagem | 2600 m |
| Distância de aterragem | 1700 m |

Motores: CFM LEAP-1B.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7297/en>

Lugares por fila em económica: 6. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Two main systems (A and B) and a standby system, at 3,000 psi. \* |
| Electrical | One generator on each engine and one on the APU. \* |
| Spoilers | Fly-by-wire spoilers; the other controls are conventional. |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Engine parts | Composite fan blades and inlet; aluminium laminar-flow inlet lip. |
| Fuselage | Skins thickened in some places compared with the 737NG. |
| Wing | Aluminium alloy two-spar wing box. \* |

## Airbus A330

Modelos: A332, A333, A339. Fonte: <https://en.wikipedia.org/wiki/A330>

- **Wing:** Long wing of about 30° sweep, shared in origin with the A340. The A330neo adds span and curved tips.
- **Structure:** Wide-body, two aisles, 5.64 m circular fuselage. Mainly aluminium with composite control surfaces.
- **Controls:** Fly-by-wire with side-sticks, cockpit commonality with the A320.
- **Engines:** Two turbofans: CF6-80E, PW4000 or Trent 700. A330neo: Trent 7000.

### A332: Airbus A330-200

| Característica | Valor |
|---|---|
| Comprimento | 58.82 m |
| Envergadura | 60.3 m |
| Altura | 17.39 m |
| Área da asa | 361.6 m² |
| Largura da fuselagem | 5.64 m |
| Peso máximo à descolagem | 242 t |
| Lugares | up to 406 |
| Cruzeiro | Mach 0.82 |
| Alcance | 13450 km |
| Primeiro voo | 1997 |
| Altitude máxima | 41450 ft (EASA) |
| Velocidade máxima | Mach 0.86 |
| Combustível | 139,090 L (EASA) |
| Limite certificado de passageiros | 406 (EASA) |
| Carga paga máxima | 49.4 t |
| Distância de descolagem | 2770 m |
| Distância de aterragem | 1730 m |

Motores: Rolls-Royce Trent 700, General Electric CF6-80E1, Pratt & Whitney PW4000-100.

Ficha de certificação: <https://www.easa.europa.eu/sites/default/files/dfu/A330%20EASA%20TCDS%20A.004%20-%20Issue%2056.pdf>

### A333: Airbus A330-300

| Característica | Valor |
|---|---|
| Comprimento | 63.66 m |
| Envergadura | 60.3 m |
| Altura | 16.79 m |
| Área da asa | 361.6 m² |
| Largura da fuselagem | 5.64 m |
| Peso máximo à descolagem | 242 t |
| Lugares | up to 440 |
| Cruzeiro | Mach 0.82 |
| Alcance | 11750 km |
| Primeiro voo | 1992 |
| Altitude máxima | 41450 ft (EASA) |
| Velocidade máxima | Mach 0.86 |
| Combustível | 139,090 L (EASA) |
| Carga paga máxima | 45.6 t |
| Distância de descolagem | 2770 m |
| Distância de aterragem | 1730 m |

Motores: Rolls-Royce Trent 700, General Electric CF6-80E1, Pratt & Whitney PW4000-100.

Ficha de certificação: <https://www.easa.europa.eu/sites/default/files/dfu/A330%20EASA%20TCDS%20A.004%20-%20Issue%2056.pdf>

### A339: Airbus A330-900

| Característica | Valor |
|---|---|
| Comprimento | 63.66 m |
| Envergadura | 64 m |
| Altura | 16.79 m |
| Área da asa | 374 m² \* |
| Largura da fuselagem | 5.64 m |
| Peso máximo à descolagem | 251 t |
| Lugares | 287 typical |
| Cruzeiro | Mach 0.82 \* |
| Alcance | 13334 km |
| Primeiro voo | 2017 |
| Altitude máxima | 41450 ft (EASA) |
| Velocidade máxima | Mach 0.86 |
| Combustível | 139,090 L (EASA) |
| Limite certificado de passageiros | 440 (EASA) |

Motores: Rolls-Royce Trent 7000.

Ficha de certificação: <https://www.easa.europa.eu/sites/default/files/dfu/A330%20EASA%20TCDS%20A.004%20-%20Issue%2056.pdf>

Lugares por fila em económica: 8. Depósito central: sim. Depósito de compensação: sim.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Three independent systems (green, blue, yellow) at 3,000 psi. \* |
| Electrical | One generator on each engine plus one on the APU. \* |
| Emergency power | Ram air turbine. \* |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy. \* |
| Wing | Aluminium alloy wing box. \* |
| Composite parts | Fin, tailplane and control surfaces, about 10% of structure weight. |

## Airbus A350

Modelos: A359, A35K. Fonte: <https://en.wikipedia.org/wiki/A350>

- **Wing:** Carbon composite wing with a curved raked tip. Flaps adjust in flight to optimise lift distribution.
- **Structure:** More than half of the airframe is composite, including fuselage panels and wing.
- **Controls:** Fly-by-wire with side-sticks and large shared displays.
- **Engines:** Two Rolls-Royce Trent XWB turbofans.

### A359: Airbus A350-900

| Característica | Valor |
|---|---|
| Comprimento | 66.8 m |
| Envergadura | 64.75 m |
| Altura | 17.05 m |
| Área da asa | 442 m² |
| Largura da fuselagem | 5.96 m |
| Peso máximo à descolagem | 283 t |
| Lugares | 325 typical, 440 max |
| Cruzeiro | Mach 0.85 |
| Alcance | 15742 km |
| Primeiro voo | 2013 |
| Altitude máxima | 43100 ft (EASA) |
| Combustível | 140,795 L (EASA) |
| Limite certificado de passageiros | 440 (EASA) |
| Carga paga máxima | 53.3 t |

Motores: Rolls-Royce Trent XWB.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/17736/en>

### A35K: Airbus A350-1000

| Característica | Valor |
|---|---|
| Comprimento | 73.79 m |
| Envergadura | 64.75 m |
| Altura | 17.08 m |
| Área da asa | 464.3 m² |
| Largura da fuselagem | 5.96 m |
| Peso máximo à descolagem | 322 t |
| Lugares | 369 typical, 480 max |
| Cruzeiro | Mach 0.85 |
| Alcance | 16668 km |
| Primeiro voo | 2016 |
| Altitude máxima | 41450 ft (EASA) |
| Combustível | 158,791 L (EASA) |
| Limite certificado de passageiros | 480 (EASA) |
| Carga paga máxima | 68 t |

Motores: Rolls-Royce Trent XWB.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/17736/en>

Lugares por fila em económica: 9. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Two systems at 5,000 psi, backed up by electrically powered actuators (2H/2E). \* |
| Electrical | Two 100 kVA variable-frequency generators on each engine. \* |
| Emergency power | 50 kVA ram air turbine in the lower fuselage. |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |
| APU | Honeywell HGT1700, 1,300 kW. |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| By weight | 53% composite, 19% aluminium and Al-Li, 14% titanium, 6% steel, 8% other. |
| Composite areas | Mainly carbon fibre in the tail, wing and fuselage. |

## Airbus A380

Modelos: A388. Fonte: <https://en.wikipedia.org/wiki/A380>

- **Wing:** Very large wing, sized for heavier future variants. Wingtip fences.
- **Structure:** Full-length double deck with an oval cross-section. GLARE fibre-metal laminate in the upper fuselage.
- **Controls:** Fly-by-wire with electro-hydrostatic backup actuators.
- **Engines:** Four Trent 900 or Engine Alliance GP7200 turbofans; thrust reversers on the inner two only.

### A388: Airbus A380-800

| Característica | Valor |
|---|---|
| Comprimento | 72.72 m |
| Envergadura | 79.75 m |
| Altura | 24.09 m |
| Área da asa | 845 m² |
| Largura da fuselagem | 7.14 m \* |
| Peso máximo à descolagem | 575 t |
| Lugares | 525 typical, 853 max |
| Cruzeiro | Mach 0.85 |
| Alcance | 14800 km |
| Primeiro voo | 2005 |
| Altitude máxima | 43100 ft |
| Velocidade máxima | Mach 0.89 |
| Combustível | 324,339 L (EASA) |
| Limite certificado de passageiros | 868 (EASA) |
| Distância de descolagem | 3000 m |

Motores: Rolls-Royce Trent 900, Engine Alliance GP7200.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7309/en>

Lugares por fila em económica: 10. Depósito central: sim. Depósito de compensação: sim.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Two systems at 350 bar (5,000 psi), eight engine pumps, titanium lines. |
| Electrical | Four 150 kVA variable-frequency generators and aluminium power cables. |
| Pressurisation | Cabin kept at the equivalent of 5,000 ft up to 39,000 ft. |
| Emergency power | Ram air turbine. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Mostly aluminium alloy, with GLARE in the upper part. |
| Wing | Carbon-fibre centre wing box; laser-welded aluminium alloys elsewhere. |
| Composites | More than 20% of the airframe. |

## Embraer E-Jet

Modelos: E190, E195. Fonte: <https://en.wikipedia.org/wiki/E190>

- **Wing:** Low swept wing with winglets.
- **Structure:** Double-bubble fuselage, four abreast with no middle seats.
- **Controls:** Fly-by-wire with control yokes.
- **Engines:** Two GE CF34-10E turbofans with FADEC.

### E190: Embraer E190

| Característica | Valor |
|---|---|
| Comprimento | 36.25 m |
| Envergadura | 28.73 m |
| Altura | 10.57 m |
| Área da asa | 92.5 m² |
| Largura da fuselagem | 3.01 m |
| Peso máximo à descolagem | 51.8 t |
| Lugares | 96 typical, 114 max |
| Cruzeiro | Mach 0.78 |
| Alcance | 4537 km |
| Primeiro voo | 2004 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 |
| Combustível | 13 t |
| Limite certificado de passageiros | 114 (EASA) |
| Carga paga máxima | 13.1 t |
| Distância de descolagem | 2100 m |
| Distância de aterragem | 1244 m |

Motores: General Electric CF34-10E.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7382/en>

### E195: Embraer E195

| Característica | Valor |
|---|---|
| Comprimento | 38.66 m |
| Envergadura | 28.73 m |
| Altura | 10.54 m |
| Área da asa | 92.5 m² |
| Largura da fuselagem | 3.01 m |
| Peso máximo à descolagem | 52.3 t |
| Lugares | 100 typical, 124 max |
| Cruzeiro | Mach 0.78 |
| Alcance | 4260 km |
| Primeiro voo | 2004 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 |
| Combustível | 13 t |
| Limite certificado de passageiros | 124 (EASA) |
| Carga paga máxima | 13.9 t |
| Distância de descolagem | 2179 m |
| Distância de aterragem | 1275 m |

Motores: General Electric CF34-10E.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7382/en>

Lugares por fila em económica: 4. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Three systems at 3,000 psi. \* |
| Suppliers | Hamilton Sundstrand APU and electrical system; Parker fuel system. |
| Emergency power | Ram air turbine. \* |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy, double-bubble section. \* |
| Wing | Aluminium wing box with composite control surfaces. \* |

## Embraer E-Jet E2

Modelos: E290, E295. Fonte: <https://en.wikipedia.org/wiki/E190-E2>

- **Wing:** New high aspect ratio wing (about 11 to 12) with raked tips.
- **Structure:** Keeps the four-abreast E-Jet fuselage with new, taller landing gear.
- **Controls:** Full fly-by-wire.
- **Engines:** Two Pratt & Whitney PW1900G geared turbofans.

### E290: Embraer E190-E2

| Característica | Valor |
|---|---|
| Comprimento | 36.25 m |
| Envergadura | 33.72 m |
| Altura | 10.96 m |
| Área da asa | 103 m² |
| Largura da fuselagem | 3.01 m |
| Peso máximo à descolagem | 56.4 t |
| Lugares | up to 114 |
| Cruzeiro | Mach 0.78 |
| Alcance | 5460 km |
| Primeiro voo | 2016 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 |
| Limite certificado de passageiros | 114 (EASA) |
| Carga paga máxima | 13.5 t |
| Distância de descolagem | 1615 m |
| Distância de aterragem | 1215 m |

Motores: Pratt & Whitney PW1900G.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7382/en>

### E295: Embraer E195-E2

| Característica | Valor |
|---|---|
| Comprimento | 41.51 m |
| Envergadura | 35.12 m |
| Altura | 10.91 m |
| Área da asa | 103 m² \* |
| Largura da fuselagem | 3.01 m |
| Peso máximo à descolagem | 62.5 t |
| Lugares | up to 146 |
| Cruzeiro | Mach 0.78 |
| Alcance | 5600 km |
| Primeiro voo | 2017 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 |
| Limite certificado de passageiros | 146 (EASA) |
| Carga paga máxima | 16.15 t |
| Distância de descolagem | 1840 m |
| Distância de aterragem | 1290 m |

Motores: Pratt & Whitney PW1900G.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7382/en>

Lugares por fila em económica: 4. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Flight controls | Full fly-by-wire. \* |
| Hydraulics | Three systems. \* |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy, double-bubble section. \* |
| Wing | New aluminium wing with composite control surfaces. \* |

## ATR 72

Modelos: AT76. Fonte: <https://en.wikipedia.org/wiki/ATR72>

- **Wing:** High, straight wing, efficient at low speed. About 30% of the wing is composite.
- **Structure:** High wing and T-tail keep propellers and tailplane clear; rear passenger door.
- **Controls:** Conventional mechanical controls with glass cockpit on the -600.
- **Engines:** Two Pratt & Whitney Canada PW127 turboprops with six-blade propellers.

### AT76: ATR 72-600

| Característica | Valor |
|---|---|
| Comprimento | 27.17 m |
| Envergadura | 27.05 m |
| Altura | 7.65 m |
| Área da asa | 61 m² |
| Largura da fuselagem | 2.87 m \* |
| Peso máximo à descolagem | 23 t |
| Lugares | 72 typical, 78 max |
| Cruzeiro | About 510 km/h |
| Alcance | 1404 km |
| Primeiro voo | 2009 |
| Altitude máxima | 25000 ft |
| Combustível | 5 t |
| Carga paga máxima | 7.55 t |
| Distância de descolagem | 1279 m |
| Distância de aterragem | 915 m |

Motores: Pratt & Whitney Canada PW127.

Lugares por fila em económica: 4. Depósito central: não. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Two systems pressurised by electric pumps, for gear, flaps, spoilers, brakes and steering. \* |
| Ice protection | Inflatable rubber boots on the leading edges; electric heating on propellers and windows. \* |
| Ground power | Hotel Mode: the right engine runs with the propeller braked. |
| Flight controls | Mechanical cables. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Wing | Carbon fibre makes up about 30% of its weight. |
| Fuselage | Aluminium alloy. \* |

## De Havilland Canada Dash 8 Q400

Modelos: DH8D. Fonte: <https://en.wikipedia.org/wiki/Dash_8>

- **Wing:** High wing of high aspect ratio.
- **Structure:** Long fuselage, T-tail, main gear folding into the engine nacelles. Active noise and vibration suppression.
- **Controls:** Conventional controls with powered rudder and elevators.
- **Engines:** Two Pratt & Whitney Canada PW150A turboprops.

### DH8D: Dash 8 Q400

| Característica | Valor |
|---|---|
| Comprimento | 32.83 m |
| Envergadura | 28.42 m |
| Altura | 8.34 m |
| Área da asa | 64 m² |
| Largura da fuselagem | 2.69 m |
| Peso máximo à descolagem | 30.5 t |
| Lugares | 82 typical, 90 max |
| Cruzeiro | About 660 km/h |
| Alcance | 2040 km |
| Primeiro voo | 1998 |
| Altitude máxima | 25000 ft (EASA) |
| Combustível | 6,526 L (EASA) |
| Limite certificado de passageiros | 90 (EASA) |
| Carga paga máxima | 8.5 t |
| Distância de descolagem | 1425 m |
| Distância de aterragem | 1289 m |

Motores: Pratt & Whitney Canada PW150A.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/7257/en>

Lugares por fila em económica: 4. Depósito central: não. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Ice protection | Inflatable rubber boots on the leading edges. \* |
| Noise | Active noise and vibration suppression. |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Skins | Chemically milled components. |
| Fuselage | Aluminium alloy. \* |

## Bombardier CRJ900

Modelos: CRJ9. Fonte: <https://en.wikipedia.org/wiki/CRJ9>

- **Wing:** Swept wing with winglets.
- **Structure:** Rear-mounted engines and T-tail keep the wing clean and the aircraft low to the ground.
- **Controls:** Conventional controls; glass cockpit.
- **Engines:** Two GE CF34-8C5 turbofans.

### CRJ9: Bombardier CRJ900

| Característica | Valor |
|---|---|
| Comprimento | 36.2 m |
| Envergadura | 24.9 m |
| Altura | 7.5 m |
| Área da asa | 71.1 m² |
| Largura da fuselagem | 2.69 m |
| Peso máximo à descolagem | 38.3 t |
| Lugares | up to 90 |
| Cruzeiro | About 830 km/h |
| Alcance | 2871 km |
| Primeiro voo | 2001 |
| Altitude máxima | 41000 ft |
| Velocidade máxima | Mach 0.82 |
| Combustível | 8.9 t |
| Carga paga máxima | 10.2 t |
| Distância de descolagem | 1770 m |
| Distância de aterragem | 1630 m |

Motores: General Electric CF34-8C.

Lugares por fila em económica: 4. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Hydraulics | Three independent systems. \* |
| Emergency power | Air-driven generator that drops into the airflow. \* |
| APU | Honeywell RE220. |
| Air system | Engine bleed air feeds cabin pressurisation, air conditioning and wing anti-ice. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium alloy. \* |
| Wing | Aluminium wing box. \* |

## Airbus A220

Modelos: BCS1, BCS3. Fonte: <https://en.wikipedia.org/wiki/BCS3>

- **Wing:** Composite wing, aspect ratio about 11.
- **Structure:** Aluminium-lithium fuselage, five abreast.
- **Controls:** Fly-by-wire with side-sticks.
- **Engines:** Two Pratt & Whitney PW1500G geared turbofans.

### BCS1: Airbus A220-100

| Característica | Valor |
|---|---|
| Comprimento | 35 m |
| Envergadura | 35.1 m |
| Altura | 11.5 m |
| Área da asa | 112.3 m² |
| Largura da fuselagem | 3.5 m |
| Peso máximo à descolagem | 63.1 t |
| Lugares | 108 to 133 |
| Cruzeiro | Mach 0.78 |
| Alcance | 6300 km \* |
| Primeiro voo | 2013 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 (EASA) |
| Combustível | 21,918 L |
| Limite certificado de passageiros | 127 (EASA) |
| Carga paga máxima | 15.1 t |
| Distância de descolagem | 1500 m |
| Distância de aterragem | 1390 m |

Motores: Pratt & Whitney PW1500G.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/20964/en>

### BCS3: Airbus A220-300

| Característica | Valor |
|---|---|
| Comprimento | 38.7 m |
| Envergadura | 35.1 m |
| Altura | 11.5 m |
| Área da asa | 112.3 m² |
| Largura da fuselagem | 3.5 m |
| Peso máximo à descolagem | 70.9 t |
| Lugares | 130 to 160 |
| Cruzeiro | Mach 0.78 |
| Alcance | 6570 km \* |
| Primeiro voo | 2015 |
| Altitude máxima | 41000 ft (EASA) |
| Velocidade máxima | Mach 0.82 (EASA) |
| Combustível | 21,918 L |
| Limite certificado de passageiros | 149 (EASA) |
| Carga paga máxima | 18.7 t |
| Distância de descolagem | 1900 m |
| Distância de aterragem | 1510 m |

Motores: Pratt & Whitney PW1500G.

Ficha de certificação: <https://www.easa.europa.eu/en/downloads/20964/en>

Lugares por fila em económica: 5. Depósito central: sim. Depósito de compensação: não.

**Sistemas**

| Item | Descrição |
|---|---|
| Flight controls | Fly-by-wire with side-stick controllers. |
| Suppliers | Parker: flight controls, fuel and hydraulics. Liebherr: air system. |
| Hydraulics | Three independent systems. \* |

**Estrutura e materiais**

| Item | Descrição |
|---|---|
| Fuselage | Aluminium-lithium, with a composite rear section. |
| Wing and tail | Composite, as are the engine nacelles. |
| Share | About 46% composite and 24% aluminium-lithium. |

## Motores

### CFM56-5B

| Característica | Valor |
|---|---|
| Bypass ratio | 5.4 to 6.0 |
| Pressure ratio | 32.6 to 35.5 |
| Stages | Fan, 4 LP, 9 HP compressor; 1 HP, 4 LP turbine |
| Thrust | 96 to 147 kN |

Andares: Compressor de baixa 4, de alta 9, Turbina de alta 1, de baixa 4.

Fonte: <https://en.wikipedia.org/wiki/CFM56>

### IAE V2500-A5

| Característica | Valor |
|---|---|
| Fan diameter | 161 cm |
| Bypass ratio | 4.5 to 4.9:1 |
| Stages | Fan, 4 LP, 10 HP compressor; 2 HP, 5 LP turbine |
| Thrust | about 105 to 147 kN |

Andares: Compressor de baixa 4, de alta 10, Turbina de alta 2, de baixa 5.

Fonte: <https://en.wikipedia.org/wiki/IAE_V2500>

### CFM LEAP-1A

| Característica | Valor |
|---|---|
| Fan diameter | 198 cm, composite blades |
| Bypass ratio | 11:1 |
| Pressure ratio | 40:1 |
| Stages | Fan, 3 LP, 10 HP compressor; 2 HP, 7 LP turbine |
| Thrust | up to 143 kN |

Andares: Compressor de baixa 3, de alta 10, Turbina de alta 2, de baixa 7.

Fonte: <https://en.wikipedia.org/wiki/CFM_International_LEAP>

### Pratt & Whitney PW1100G

| Característica | Valor |
|---|---|
| Fan diameter | 206 cm, 20 blades |
| Bypass ratio | 12.5:1 |
| Gearbox | About 3:1 between fan and low-pressure spool |
| Stages | Geared fan, 3 LP, 8 HP compressor; 2 HP, 3 LP turbine |
| Thrust | 107 to 156 kN |

Andares: Compressor de baixa 3, de alta 8, Turbina de alta 2, de baixa 3.

Fonte: <https://en.wikipedia.org/wiki/PW1000G>

### CFM56-7B

| Característica | Valor |
|---|---|
| Fan diameter | 155 cm |
| Bypass ratio | 5.1 to 5.5 |
| Pressure ratio | 32.8 |
| Stages | Fan, 3 LP, 9 HP compressor; 1 HP, 4 LP turbine |
| Thrust | 87 to 121 kN |

Andares: Compressor de baixa 3, de alta 9, Turbina de alta 1, de baixa 4.

Fonte: <https://en.wikipedia.org/wiki/CFM56>

### CFM LEAP-1B

| Característica | Valor |
|---|---|
| Fan diameter | 176 cm, composite blades |
| Bypass ratio | 9:1 |
| Turbine | 2 HP, 5 LP stages |
| Thrust | up to 130 kN |

Andares: Compressor de baixa 3, de alta 10, Turbina de alta 2, de baixa 5 \*.

Fonte: <https://en.wikipedia.org/wiki/CFM_International_LEAP>

### Rolls-Royce Trent 700

| Característica | Valor |
|---|---|
| Fan diameter | 247 cm, 26 blades |
| Bypass ratio | 5:1 |
| Pressure ratio | 36:1 |
| Spools | Three: 8 IP, 6 HP compressor; 1 HP, 1 IP, 4 LP turbine |
| Thrust | 300 to 316 kN |

Andares: Compressor de baixa 0, intermédio 8, de alta 6, Turbina de alta 1, intermédia 1, de baixa 4.

Fonte: <https://en.wikipedia.org/wiki/RR_Trent>

### General Electric CF6-80E1

| Característica | Valor |
|---|---|
| Fan diameter | 244 cm |
| Bypass ratio | about 5:1 |
| Pressure ratio | about 33 to 35:1 |
| Thrust | about 293 to 320 kN |

Andares: Compressor de baixa 4, de alta 14, Turbina de alta 2, de baixa 5 \*.

Fonte: <https://en.wikipedia.org/wiki/General_Electric_CF6>

### Pratt & Whitney PW4000-100

| Característica | Valor |
|---|---|
| Fan diameter | 254 cm |
| Bypass ratio | 4.9:1 |
| Pressure ratio | 32 to 34:1 |
| Compressor | Fan, 5 LP and 11 HP stages |
| Thrust | 287 to 311 kN |

Andares: Compressor de baixa 5, de alta 11, Turbina de alta 2, de baixa 5 \*.

Fonte: <https://en.wikipedia.org/wiki/Pratt_%26_Whitney_PW4000>

### Rolls-Royce Trent 7000

| Característica | Valor |
|---|---|
| Fan diameter | 284 cm, 20 blades |
| Bypass ratio | 10:1 |
| Pressure ratio | 50:1 |
| Spools | Three |
| Thrust | 300 to 320 kN |

Andares: Compressor de baixa 0, intermédio 8, de alta 6, Turbina de alta 1, intermédia 1, de baixa 6.

Fonte: <https://en.wikipedia.org/wiki/RR_Trent>

### Rolls-Royce Trent XWB

| Característica | Valor |
|---|---|
| Fan diameter | 300 cm, 22 blades |
| Bypass ratio | 9.6:1 |
| Pressure ratio | 50:1 |
| Spools | Three: 8 IP, 6 HP compressor; 1 HP, 2 IP, 6 LP turbine |
| Thrust | 370 to 430 kN |

Andares: Compressor de baixa 0, intermédio 8, de alta 6, Turbina de alta 1, intermédia 2, de baixa 6.

Fonte: <https://en.wikipedia.org/wiki/RR_Trent>

### Rolls-Royce Trent 900

| Característica | Valor |
|---|---|
| Fan diameter | 295 cm, 24 blades |
| Bypass ratio | about 8.5:1 |
| Pressure ratio | 37 to 39:1 |
| Spools | Three |
| Thrust | 334 to 374 kN |

Andares: Compressor de baixa 0, intermédio 8, de alta 6, Turbina de alta 1, intermédia 1, de baixa 5.

Fonte: <https://en.wikipedia.org/wiki/RR_Trent>

### Engine Alliance GP7200

| Característica | Valor |
|---|---|
| Fan diameter | 296 cm, 24 hollow titanium blades |
| Bypass ratio | 8.8:1 |
| Pressure ratio | 43.9:1 |
| Stages | Fan, 5 LP, 9 HP compressor; 2 HP, 6 LP turbine |
| Thrust | 332 to 363 kN |

Andares: Compressor de baixa 5, de alta 9, Turbina de alta 2, de baixa 6.

Fonte: <https://en.wikipedia.org/wiki/Engine_Alliance_GP7000>

### General Electric GEnx-1B

| Característica | Valor |
|---|---|
| Fan diameter | 282 cm |
| Bypass ratio | up to 9:1 |
| HP compressor | 10 stages |
| Thrust | 255 to 358 kN |

Andares: Compressor de baixa 4, de alta 10, Turbina de alta 2, de baixa 7 \*.

Fonte: <https://en.wikipedia.org/wiki/GEnx>

### Rolls-Royce Trent 1000

| Característica | Valor |
|---|---|
| Fan diameter | 284 cm, 20 blades |
| Bypass ratio | 10:1 |
| Pressure ratio | 50:1 |
| Spools | Three |
| Thrust | 285 to 331 kN |

Andares: Compressor de baixa 0, intermédio 8, de alta 6, Turbina de alta 1, intermédia 1, de baixa 6.

Fonte: <https://en.wikipedia.org/wiki/RR_Trent>

### General Electric GE90-94B

| Característica | Valor |
|---|---|
| Fan diameter | 312 cm |
| Bypass ratio | 8.4 to 9:1 |
| Pressure ratio | 40:1 |
| Stages | Fan, 3 LP, 10 HP compressor; 2 HP, 6 LP turbine |
| Thrust | 361 to 433 kN (GE90 -76B to -94B) |

Andares: Compressor de baixa 3, de alta 10, Turbina de alta 2, de baixa 6.

Fonte: <https://en.wikipedia.org/wiki/GE90>

### Pratt & Whitney PW4000-112

| Característica | Valor |
|---|---|
| Fan diameter | 284 cm |
| Bypass ratio | 5.8 to 6.4:1 |
| Pressure ratio | 34 to 43:1 |
| Compressor | Fan, 6 LP and 11 HP stages |
| Thrust | 344 to 408 kN |

Andares: Compressor de baixa 6, de alta 11, Turbina de alta 2, de baixa 7 \*.

Fonte: <https://en.wikipedia.org/wiki/Pratt_%26_Whitney_PW4000>

### Rolls-Royce Trent 800

| Característica | Valor |
|---|---|
| Fan diameter | 280 cm, 26 titanium blades |
| Bypass ratio | 6.4:1 |
| Pressure ratio | 34 to 41:1 |
| Spools | Three: 8 IP, 6 HP compressor; 1 HP, 1 IP, 5 LP turbine |
| Thrust | 341 to 413 kN |

Andares: Compressor de baixa 0, intermédio 8, de alta 6, Turbina de alta 1, intermédia 1, de baixa 5.

Fonte: <https://en.wikipedia.org/wiki/Rolls-Royce_Trent_800>

### General Electric GE90-115B

| Característica | Valor |
|---|---|
| Fan diameter | 325 cm, 22 composite blades |
| Bypass ratio | 9:1 |
| Pressure ratio | 42:1 |
| Stages | Fan, 4 LP, 9 HP compressor; 2 HP, 6 LP turbine |
| Thrust | up to 514 kN |

Andares: Compressor de baixa 4, de alta 9, Turbina de alta 2, de baixa 6.

Fonte: <https://en.wikipedia.org/wiki/GE90>

### Pratt & Whitney PW4000-94

| Característica | Valor |
|---|---|
| Fan diameter | 239 cm |
| Bypass ratio | 4.8 to 5:1 |
| Pressure ratio | 27.5 to 32.3:1 |
| Compressor | Fan, 4 LP and 11 HP stages |
| Thrust | 222 to 276 kN |

Andares: Compressor de baixa 4, de alta 11, Turbina de alta 2, de baixa 4 \*.

Fonte: <https://en.wikipedia.org/wiki/Pratt_%26_Whitney_PW4000>

### General Electric CF6-80C2

| Característica | Valor |
|---|---|
| Fan diameter | 236 cm |
| Bypass ratio | about 5:1 |
| Pressure ratio | about 27 to 32:1 |
| Stages | Fan, 4 LP, 14 HP compressor; 2 HP, 5 LP turbine |
| Thrust | about 232 to 276 kN |

Andares: Compressor de baixa 4, de alta 14, Turbina de alta 2, de baixa 5.

Fonte: <https://en.wikipedia.org/wiki/General_Electric_CF6>

### Rolls-Royce RB211-524G/H

| Característica | Valor |
|---|---|
| Bypass ratio | 4.3:1 |
| Pressure ratio | about 33:1 |
| Spools | Three |
| Thrust | 253 to 264 kN |

Andares: Compressor de baixa 0, intermédio 7, de alta 6, Turbina de alta 1, intermédia 1, de baixa 3 \*.

Fonte: <https://en.wikipedia.org/wiki/Rolls-Royce_RB211>

### General Electric GEnx-2B

| Característica | Valor |
|---|---|
| Fan diameter | 266 cm |
| Thrust | 300 kN (take-off) |

Andares: Compressor de baixa 3, de alta 10, Turbina de alta 2, de baixa 6 \*.

Fonte: <https://en.wikipedia.org/wiki/GEnx>

### Rolls-Royce RB211-535E4

| Característica | Valor |
|---|---|
| Fan diameter | 188 cm |
| Bypass ratio | 4.4:1 |
| Pressure ratio | 25:1 |
| Spools | Three: 6 IP, 6 HP compressor stages |
| Thrust | about 180 to 190 kN |

Andares: Compressor de baixa 0, intermédio 6, de alta 6, Turbina de alta 1, intermédia 1, de baixa 3 \*.

Fonte: <https://en.wikipedia.org/wiki/Rolls-Royce_RB211>

### Pratt & Whitney PW2000

| Característica | Valor |
|---|---|
| Diameter | 199 cm (whole engine) |
| Bypass ratio | 6:1 |
| Stages | Fan, 4 LP, 12 HP compressor; 2 HP, 5 LP turbine |
| Thrust | 171 to 195 kN |

Andares: Compressor de baixa 4, de alta 12, Turbina de alta 2, de baixa 5.

Fonte: <https://en.wikipedia.org/wiki/Pratt_%26_Whitney_PW2000>

### General Electric CF34-10E

| Característica | Valor |
|---|---|
| Bypass ratio | 5.4:1 |
| Compressor | 3 LP and 9 HP stages |
| Turbine | 1 HP stage and LP turbine |
| Thrust | about 82 to 91 kN |

Andares: Compressor de baixa 3, de alta 9, Turbina de alta 1, de baixa 4 \*.

Fonte: <https://en.wikipedia.org/wiki/General_Electric_CF34>

### Pratt & Whitney PW1900G

| Característica | Valor |
|---|---|
| Bypass ratio | 12:1 |
| Thrust | 76 to 102 kN |

Andares: Compressor de baixa 3, de alta 8, Turbina de alta 2, de baixa 3 \*.

Fonte: <https://en.wikipedia.org/wiki/PW1000G>

### Pratt & Whitney Canada PW127

| Característica | Valor |
|---|---|
| Type | Two-spool turboprop |
| Power | about 1,950 kW (PW127M) |
| Compressor | Two centrifugal stages |

Andares: Compressor de baixa 1, de alta 1, Turbina de alta 1, intermédia 1, de baixa 2 \*.

Fonte: <https://en.wikipedia.org/wiki/PW100>

### Pratt & Whitney Canada PW150A

| Característica | Valor |
|---|---|
| Type | Turboprop |
| Power | about 3,700 kW |
| Compressor | 3 axial and 1 centrifugal stage |

Andares: Compressor de baixa 3, de alta 1, Turbina de alta 1, intermédia 1, de baixa 2 \*.

Fonte: <https://en.wikipedia.org/wiki/PW100>

### General Electric CF34-8C

| Característica | Valor |
|---|---|
| Fan diameter | 117 cm |
| Bypass ratio | 5:1 |
| Pressure ratio | 28 to 28.5:1 |
| HP compressor | 10 stages |
| Thrust | 61 to 65 kN |

Andares: Compressor de baixa 0, de alta 10, Turbina de alta 2, de baixa 4 \*.

Fonte: <https://en.wikipedia.org/wiki/General_Electric_CF34>

### Pratt & Whitney PW1500G

| Característica | Valor |
|---|---|
| Fan diameter | 185 cm, 18 blades |
| Bypass ratio | 12.5:1 |
| Gearbox | 3.06:1 |
| Thrust | 85 to 104 kN |

Andares: Compressor de baixa 3, de alta 8, Turbina de alta 2, de baixa 3 \*.

Fonte: <https://en.wikipedia.org/wiki/PW1000G>
