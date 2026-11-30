import { prisma } from "./prisma";
import { matchesSectorAndGerencia } from "./constants";

export async function getUniqueActiveProfiles(allowedSectors?: string[] | null) {
  const perfiles = await prisma.jobProfile.findMany({
    where: { isActive: true },
    select: {
      id: true,
      title: true,
      gerencia: true
    },
    orderBy: { title: "asc" }
  });

  const matchingProfiles =
    allowedSectors && allowedSectors.length > 0
      ? perfiles.filter((p) =>
          allowedSectors.some((sec) => matchesSectorAndGerencia(sec, p.gerencia))
        )
      : perfiles;

  const uniqueProfiles = [];
  const titlesSeen = new Set<string>();

  for (const p of matchingProfiles) {
    if (!titlesSeen.has(p.title)) {
      titlesSeen.add(p.title);
      uniqueProfiles.push(p);
    }
  }

  return uniqueProfiles;
}
