export const BASES_OPERATIVAS = [
  "Dock Sud",
  "Bernal",
  "Berazategui",
  "Quilmes",
  "Hudson",
  "Samborombón",
  "Polo Hudson",
  "La Huella",
  "Madariaga",
  "Mar Chiquita",
  "Maipu",
  "Mar del Plata",
  "Sede Central"
];

export const SVIA_STATIONS = [
  "La Huella",
  "Madariaga",
  "Mar Chiquita",
  "Maipu"
];

function normalizeText(s: string): string {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function cleanGerenciaPrefix(s: string): string {
  return normalizeText(s)
    .replace(/^(gerencia\s+de\s+|subgerencia\s+de\s+|sub-gerencia\s+de\s+|sector\s+de\s+|gerencia\s+|subgerencia\s+|sub-gerencia\s+|sector\s+)/g, "")
    .trim();
}

export function getForcedBaseFromSectorName(sectorName?: string | null): string | null {
  if (!sectorName) return null;
  const norm = normalizeText(sectorName);
  if (norm.includes("la huella")) return "La Huella";
  if (norm.includes("madariaga")) return "Madariaga";
  if (norm.includes("mar chiquita")) return "Mar Chiquita";
  if (norm.includes("maipu")) return "Maipu";
  if (norm.includes("samborombon")) return "Samborombón";
  if (norm.includes("dock sud")) return "Dock Sud";
  if (norm.includes("hudson")) return "Hudson";
  if (norm.includes("bernal")) return "Bernal";
  if (norm.includes("quilmes")) return "Quilmes";
  if (norm.includes("berazategui")) return "Berazategui";
  return null;
}

export function getBaseOperativaVariants(base?: string | null): string[] {
  if (!base) return [];
  const norm = normalizeText(base).replace(/^gral\.?\s*/, "");
  if (norm.includes("maipu")) return ["Maipu", "Maipú", "MAIPU", "MAIPÚ"];
  if (norm.includes("madariaga")) return ["Madariaga", "Gral. Madariaga", "General Madariaga", "MADARIAGA"];
  if (norm.includes("samborombon")) return ["Samborombón", "Samborombon", "SAMBOROMBON", "SAMBOROMBÓN"];
  if (norm.includes("la huella")) return ["La Huella", "LA HUELLA"];
  if (norm.includes("mar chiquita")) return ["Mar Chiquita", "MAR CHIQUITA"];
  return [base.trim()];
}

export function isSviaSectorOrBase(name?: string | null): boolean {
  if (!name) return false;
  const norm = normalizeText(name);
  return (
    norm.includes("svia") ||
    norm.includes("la huella") ||
    norm.includes("madariaga") ||
    norm.includes("mar chiquita") ||
    norm.includes("maipu")
  );
}

export function matchesSectorAndGerencia(
  sectorOrBaseName?: string | null,
  profileGerencia?: string | null
): boolean {
  if (!sectorOrBaseName || !profileGerencia) return false;
  const sNorm = cleanGerenciaPrefix(sectorOrBaseName);
  const gNorm = cleanGerenciaPrefix(profileGerencia);
  if (sNorm === gNorm) return true;
  if (sNorm && gNorm && (sNorm.includes(gNorm) || gNorm.includes(sNorm))) return true;

  // Sector Operaciones SVIA y sus estaciones (La Huella, Madariaga, Mar Chiquita, Maipu)
  // ven todos los perfiles de Operaciones SVIA / Operaciones / Peaje / Asistencia Vial
  if (isSviaSectorOrBase(sectorOrBaseName)) {
    if (/operacion|prevencion|seguridad|asistencia|svia|peaje|la huella|madariaga|mar chiquita|maipu/i.test(gNorm)) {
      return true;
    }
  }

  // Bases operativas de Operaciones AULP (Dock Sud, Bernal, Berazategui, Quilmes, Hudson, Polo Hudson, Samborombón)
  if (/dock sud|bernal|berazategui|quilmes|hudson|samborombon/i.test(sNorm)) {
    if (/operacion|peaje/i.test(gNorm)) {
      return true;
    }
  }

  // Agrupación de Prevención y Seguridad Integral con sus subsectores (Asistencia Vial, CCM, Seguridad Patrimonial)
  const isPrevSector = /prevencion|seguridad|asistencia|monitoreo|ccm/i.test(sNorm);
  const isPrevGerencia = /prevencion|seguridad|asistencia|monitoreo|ccm/i.test(gNorm);
  if (isPrevSector && isPrevGerencia) return true;

  // Agrupación de Operaciones (Operaciones, Peaje, SVIA)
  const isOpSector = /operacion|peaje/i.test(sNorm);
  const isOpGerencia = /operacion|peaje|svia/i.test(gNorm);
  if (isOpSector && isOpGerencia) return true;

  return false;
}

export function formatEmployeeName(rawName: string): string {
  if (!rawName) return "";
  const cleaned = rawName.replace(/,/g, " ").replace(/\s+/g, " ").trim();
  return cleaned
    .split(" ")
    .filter(Boolean)
    .map(word => {
      const lower = word.toLowerCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

