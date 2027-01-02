#!/usr/bin/env python3
"""Gera docs/FICHAS.md a partir de frontend/src/data/.

Correr na raiz do projeto, depois de alterar os dados:  python3 docs/gerar_fichas.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load(name):
    return json.loads((ROOT / "frontend/src/data" / f"{name}.json").read_text(encoding="utf-8"))


aircraft, families = load("aircraft"), load("families")
performance, certified = load("performance"), load("certified")
tech, engines, stages = load("tech"), load("engines"), load("engine-stages")

# field, label, unit
SPECS = [
    ("length", "Comprimento", " m"), ("wingspan", "Envergadura", " m"),
    ("height", "Altura", " m"), ("wingArea", "Área da asa", " m²"),
    ("fuselageWidth", "Largura da fuselagem", " m"), ("mtow", "Peso máximo à descolagem", " t"),
    ("seats", "Lugares", ""), ("cruise", "Cruzeiro", ""), ("range", "Alcance", " km"),
    ("firstFlight", "Primeiro voo", ""),
]


def cell(value):
    return str(value).replace("|", "\\|")


def table(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    out += ["| " + " | ".join(cell(v) for v in row) + " |" for row in rows]
    return out + [""]


def figures(code):
    """The same rows the sheet shows: certified limits take precedence."""
    spec, perf, easa = aircraft[code], performance.get(code, {}), certified.get(code, {})
    rows = [(label, f"{spec[key]}{unit}" + (" \\*" if key in spec["unverified"] else ""))
            for key, label, unit in SPECS]

    def add(label, key, easa_key, text):
        value = easa.get(easa_key) or perf.get(key)
        if value:
            rows.append((label, text.format(value) + (" (EASA)" if easa.get(easa_key) else "")))

    add("Altitude máxima", "ceiling", "ceiling", "{} ft")
    add("Velocidade máxima", "maxMach", "mmo", "Mach {}")
    add("Combustível", "fuel", "fuel", "{}")
    if easa.get("seats"):
        rows.append(("Limite certificado de passageiros", f"{easa['seats']} (EASA)"))
    add("Carga paga máxima", "payload", None, "{} t")
    add("Distância de descolagem", "takeoff", None, "{} m")
    add("Distância de aterragem", "landing", None, "{} m")
    return rows


def build():
    items = [i for t in tech.values() for i in t["systems"] + t["materials"]]
    out = [
        "# Fichas técnicas das aeronaves", "",
        "> Ficheiro gerado por `docs/gerar_fichas.py`. Não o edites à mão: corrige o JSON e volta a gerar.", "",
        f"{len(aircraft)} modelos em {len(families)} famílias, com {len(engines['engines'])} motores. "
        "Os textos técnicos estão em inglês, como aparecem na aplicação.", "",
        "## Grau de confirmação dos dados", "",
        "- `*` indica um valor que não foi confirmado numa fonte.",
        "- `(EASA)` indica um limite retirado da ficha de certificação da EASA.",
        "- Carga paga e distâncias de descolagem e aterragem, e os restantes valores de "
        "`performance.json`, **não têm marca de confirmação**: trata-os como indicativos.",
        f"- Sistemas e materiais: {sum(not i['checked'] for i in items)} de {len(items)} "
        "entradas vêm de conhecimento geral, sem confirmação.",
        f"- Andares dos motores: {sum(not s['checked'] for s in stages.values())} de {len(stages)} "
        "sem confirmação.", "",
        "## Resumo", "",
    ]
    out += table(
        ["Código", "Modelo", "Família", "Ficha EASA", "Campos por confirmar"],
        [(code, s["name"], families[s["family"]]["name"],
          "sim" if code in certified else "não", len(s["unverified"]))
         for code, s in aircraft.items()])

    for key, family in families.items():
        models = [code for code, s in aircraft.items() if s["family"] == key]
        t = tech[key]
        out += [f"## {family['name']}", "",
                f"Modelos: {', '.join(models)}. Fonte: <{t.get('source') or family['source']}>", ""]
        out += [f"- **{part.capitalize()}:** {text}" for part, text in family["notes"].items()] + [""]
        for code in models:
            out += [f"### {code}: {aircraft[code]['name']}", ""]
            out += table(["Característica", "Valor"], figures(code))
            names = engines["byAircraft"].get(code, [])
            out += [f"Motores: {', '.join(names) or 'sem informação'}.", ""]
            if code in certified:
                out += [f"Ficha de certificação: <{certified[code]['source']}>", ""]
        out += [f"Lugares por fila em económica: {t['abreast']}. "
                f"Depósito central: {'sim' if t['centreTank'] else 'não'}. "
                f"Depósito de compensação: {'sim' if t['trimTank'] else 'não'}.", ""]
        for title, part in (("Sistemas", "systems"), ("Estrutura e materiais", "materials")):
            out += [f"**{title}**", ""]
            out += table(["Item", "Descrição"],
                         [(i["label"], i["text"] + ("" if i["checked"] else " \\*")) for i in t[part]])

    out += ["## Motores", ""]
    for name, engine in engines["engines"].items():
        out += [f"### {name}", ""]
        if engine.get("facts"):
            out += table(["Característica", "Valor"], engine["facts"])
        s = stages.get(name)
        if s:
            parts = [("Compressor de baixa", "lpc"), ("intermédio", "ipc"), ("de alta", "hpc"),
                     ("Turbina de alta", "hpt"), ("intermédia", "ipt"), ("de baixa", "lpt")]
            out += ["Andares: " + ", ".join(f"{label} {s[k]}" for label, k in parts if k in s)
                    + ("" if s["checked"] else " \\*") + ".", ""]
        if engine.get("source"):
            out += [f"Fonte: <{engine['source']}>", ""]
    return "\n".join(out).rstrip() + "\n"


if __name__ == "__main__":
    (ROOT / "docs/FICHAS.md").write_text(build(), encoding="utf-8")
    print("docs/FICHAS.md gerado")
