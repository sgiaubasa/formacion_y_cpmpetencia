import { cookies } from "next/headers";
import { getForcedBaseFromSectorName } from "./constants";

export { getForcedBaseFromSectorName };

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
