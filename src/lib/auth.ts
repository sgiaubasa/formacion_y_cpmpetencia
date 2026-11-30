import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { getForcedBaseFromSectorName } from "./constants";

export { getForcedBaseFromSectorName };

const USER_PEAJE_SETTING_ID = "user_peaje_restrictions_v1";

export async function getUserPeajeMap(): Promise<Record<string, string>> {
  try {
    const setting = await prisma.appSetting.findUnique({
      where: { id: USER_PEAJE_SETTING_ID }
    });
    if (!setting?.value) return {};
    const parsed = JSON.parse(setting.value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function setUserAssignedPeaje(email: string, peaje?: string | null): Promise<void> {
  const cleanEmail = (email || "").toLowerCase().trim();
  if (!cleanEmail) return;
  const map = await getUserPeajeMap();
  const cleanPeaje = (peaje || "").trim();
  if (cleanPeaje) {
    map[cleanEmail] = cleanPeaje;
  } else {
    delete map[cleanEmail];
  }
  await prisma.appSetting.upsert({
    where: { id: USER_PEAJE_SETTING_ID },
    update: { value: JSON.stringify(map) },
    create: {
      id: USER_PEAJE_SETTING_ID,
      value: JSON.stringify(map),
      description: "Restricción de Peaje / Base Operativa por usuario"
    }
  });
}

export async function getCurrentUserAssignedPeaje(
  role: string,
  mySectorName?: string | null
): Promise<string | null> {
  if (role === "SGI" || role === "RRHH" || role === "ADMIN") return null;
  try {
    const email = (await getUserEmail()).toLowerCase().trim();
    const map = await getUserPeajeMap();
    if (email && map[email]) {
      return map[email];
    }
  } catch {
    // ignore
  }
  return getForcedBaseFromSectorName(mySectorName);
}

export async function getCurrentRole() {
  const cookieStore = await cookies();
  const role = cookieStore.get("activeRole")?.value || "VIEWER"; // Default to VIEWER
  return role;
}

export async function getUserEmail() {
  const cookieStore = await cookies();
  return cookieStore.get("userEmail")?.value || "usuario@desconocido.com";
}

export async function isSectorRole(role: string) {
  return role.startsWith("SECTOR_");
}

export async function getSectorIdFromRole(role: string) {
  if (role.startsWith("SECTOR_")) {
    return parseInt(role.replace("SECTOR_", ""));
  }
  return null;
}

export async function getAllowedSectorNames(role: string, mySectorName: string): Promise<string[]> {
  if (role === "SGI" || role === "RRHH" || role === "ADMIN") return [];
  
  if (mySectorName === "Gerencia de Prevencion y Seguridad Integral") {
    return [
      "Gerencia de Prevencion y Seguridad Integral",
      "Asistencia Vial",
      "CCM",
      "Seguridad Patrimonial"
    ];
  }

  if (["Asistencia Vial", "CCM", "Seguridad Patrimonial"].includes(mySectorName)) {
    return [mySectorName, "Gerencia de Prevencion y Seguridad Integral"];
  }

  // Si es una estación/base específica de SVIA (La Huella, Madariaga, Mar Chiquita, Maipu),
  // su sector de personal es Gerencia de Operaciones SVIA (filtrado luego por su baseOperativa)
  const forcedBase = getForcedBaseFromSectorName(mySectorName);
  if (forcedBase) {
    return Array.from(new Set([mySectorName, "Gerencia de Operaciones SVIA", "Operaciones SVIA"]));
  }

  return [mySectorName];
}
