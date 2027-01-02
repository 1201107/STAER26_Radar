// Plain-language reading of the groups of a METAR or TAF report
import words from "../data/weather.json";

const PHENOMENA: Record<string, string> = words.phenomena;
const DESCRIPTORS: Record<string, string> = words.descriptors;
const CLOUDS: Record<string, string> = words.tafClouds;
const WEATHER = /^(\+|-|VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)?((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS)*)$/;

export function weatherText(token: string): string | null {
  const match = WEATHER.exec(token);
  if (!match || (!match[2] && !match[3])) return null;
  const [, intensity, descriptor, codes] = match;
  const what = (codes.match(/../g) ?? []).map((c) => PHENOMENA[c]).join(" and ");
  let text = what;
  if (descriptor) {
    if (what) text = `${DESCRIPTORS[descriptor]} ${what}`;
    else text = descriptor === "TS" ? "thunderstorm" : descriptor === "SH" ? "showers" : DESCRIPTORS[descriptor];
  }
  if (intensity === "-") text = `light ${text}`;
  if (intensity === "+") text = `heavy ${text}`;
  if (intensity === "VC") text = `${text} in the vicinity`;
  return text;
}

function groupText(token: string): string | null {
  let m = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/.exec(token);
  if (m) {
    const [, dir, speed, gust, unit] = m;
    const u = unit === "KT" ? "kt" : "m/s";
    if (Number(speed) === 0) return "calm wind";
    const from = dir === "VRB" ? "variable" : `from ${Number(dir)}°`;
    return `wind ${Number(speed)} ${u} ${from}${gust ? `, gusting ${Number(gust)} ${u}` : ""}`;
  }
  if (token === "CAVOK") return "ceiling and visibility OK";
  if (token === "9999") return "visibility 10 km or more";
  if (/^\d{4}$/.test(token)) return `visibility ${Number(token).toLocaleString("en")} m`;
  m = /^(P)?(\d+(?:\/\d+)?)SM$/.exec(token);
  if (m) return `visibility ${m[1] ? "more than " : ""}${m[2]} statute miles`;
  m = /^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/.exec(token);
  if (m) {
    const type = m[3] === "CB" ? " (cumulonimbus)" : m[3] === "TCU" ? " (towering cumulus)" : "";
    return `${CLOUDS[m[1]]} at ${(Number(m[2]) * 100).toLocaleString("en")} ft${type}`;
  }
  m = /^VV(\d{3})$/.exec(token);
  if (m) return `sky obscured, vertical visibility ${(Number(m[1]) * 100).toLocaleString("en")} ft`;
  if (token === "NSC" || token === "SKC") return "no significant cloud";
  if (token === "NSW") return "end of significant weather";
  return weatherText(token);
}

export interface Period {
  label: string;
  parts: string[];
}

const when = (day: string, hour: string, minute = "00") => `day ${Number(day)} ${hour}:${minute}`;

// Splits a raw TAF into its periods of change. Groups that are not understood
// are kept as they are, so nothing is silently lost.
export function decodeTaf(raw: string): Period[] {
  const tokens = raw.replace(/=\s*$/, "").trim().split(/\s+/);
  let i = 0;
  while (/^(TAF|AMD|COR|[A-Z]{4}|\d{6}Z)$/.test(tokens[i] ?? "") && tokens[i] !== "BECMG") i++;
  const periods: Period[] = [{ label: "Base forecast", parts: [] }];
  const current = () => periods[periods.length - 1];
  let prefix = "";

  for (; i < tokens.length; i++) {
    const token = tokens[i];
    const from = /^FM(\d{2})(\d{2})(\d{2})$/.exec(token);
    const range = /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(token);
    const probability = /^PROB(\d{2})$/.exec(token);
    if (from) {
      periods.push({ label: `From ${when(from[1], from[2], from[3])}`, parts: [] });
    } else if (probability) {
      prefix = `${probability[1]}% probability`;
      // PROB30 TEMPO is a single group
      if (tokens[i + 1] !== "TEMPO") periods.push({ label: prefix, parts: [] });
    } else if (token === "TEMPO" || token === "BECMG") {
      const name = token === "TEMPO" ? "temporarily" : "becoming";
      const label = prefix ? `${prefix}, ${name}` : name[0].toUpperCase() + name.slice(1);
      periods.push({ label, parts: [] });
      prefix = "";
    } else if (range) {
      const text = `${when(range[1], range[2])} to ${when(range[3], range[4])}`;
      current().label += `, ${text}`;
      prefix = "";
    } else if (!/^(TX|TN)M?\d{2}\//.test(token)) {
      // "1 1/2SM" comes as two tokens
      if (/^\d$/.test(token) && /^\d\/\dSM$/.test(tokens[i + 1] ?? "")) {
        current().parts.push(`visibility ${token} ${tokens[++i].replace("SM", "")} statute miles`);
      } else {
        current().parts.push(groupText(token) ?? token);
      }
    }
  }
  return periods.filter((p) => p.parts.length);
}
