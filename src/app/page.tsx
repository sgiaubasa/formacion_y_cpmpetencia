import { prisma } from "@/lib/prisma";
import { getCurrentRole, isSectorRole, getSectorIdFromRole, getAllowedSectorNames, getCurrentUserAssignedPeaje } from "@/lib/auth";
import DashboardClient from "@/components/DashboardClient";

import { getUniqueActiveProfiles } from "@/lib/profileUtils";
import { buildSectorRecordSourceFilter } from "@/lib/sectorTrainings";
import { getCanonicalTrainingName } from "@/lib/canonicalTrainings";
import { getBaseOperativaVariants } from "@/lib/constants";

export default async function Home() {
  const role = await getCurrentRole();
  const isSector = await isSectorRole(role);
  const sectorRoleId = await getSectorIdFromRole(role);

  let allowedSectors: string[] | null = null;
  let forcedBase: string | null = null;
  if (isSector && sectorRoleId) {
    const mySector = await prisma.sector.findUnique({
      where: { id: sectorRoleId },
      select: { name: true }
    });
    if (mySector) {
      forcedBase = await getCurrentUserAssignedPeaje(role, mySector.name);
      allowedSectors = await getAllowedSectorNames(role, mySector.name);
    }
  }

  // Fetch all sectors and profiles for filter dropdowns
  const sectors = await prisma.sector.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' }
  });
  const profiles = await getUniqueActiveProfiles(allowedSectors);

  // Filter records based on role (RRHH/SGI/Admin sees all, Sector sees only their sector and trainings of their sector)
  const whereClause: any = (isSector && sectorRoleId)
    ? {
        employee: {
          ...(allowedSectors && allowedSectors.length > 0
            ? { sector: { name: { in: allowedSectors } } }
            : { sectorId: sectorRoleId }),
          ...(forcedBase ? { baseOperativa: { in: getBaseOperativaVariants(forcedBase) } } : {})
        },
        ...buildSectorRecordSourceFilter(allowedSectors)
      }
    : {};

  // Fetch training records with only required fields to minimize memory & payload
  const rawRecords = await prisma.employeeTrainingRecord.findMany({
    where: whereClause,
    select: {
      id: true,
      status: true,
      effectiveness: true,
      trainingName: true,
      scheduledDate: true,
      rescheduledDate: true,
      completedAt: true,
      employee: {
        select: {
          id: true,
          name: true,
          baseOperativa: true,
          sector: {
            select: {
              id: true,
              name: true
            }
          },
          jobProfile: {
            select: {
              id: true,
              title: true
            }
          }
        }
      }
    }
  });

  // Flatten the records for the client component, con nombre de tema canónico y baseOperativa
  const dashboardData = rawRecords.map(record => {
    let dateToUse = record.completedAt || record.rescheduledDate || record.scheduledDate;
    const canonicalTopic = getCanonicalTrainingName(record.trainingName);
    
    return {
      id: record.id,
      status: record.status, // "COMPLETED", "IN_PLAN", "GAP"
      effectiveness: record.effectiveness, // "PENDING", "EFFECTIVE", "INEFFECTIVE"
      trainingName: canonicalTopic,
      rawTrainingName: record.trainingName,
      date: dateToUse ? dateToUse.toISOString().split('T')[0] : null,
      scheduledDate: record.scheduledDate ? record.scheduledDate.toISOString().split('T')[0] : null,
      rescheduledDate: record.rescheduledDate ? record.rescheduledDate.toISOString().split('T')[0] : null,
      completedAt: record.completedAt ? record.completedAt.toISOString().split('T')[0] : null,
      isRescheduled: Boolean(record.rescheduledDate),
      employeeName: record.employee.name,
      employeeId: record.employee.id,
      baseOperativa: record.employee.baseOperativa || null,
      sectorId: record.employee.sector.id,
      sectorName: record.employee.sector.name,
      profileId: record.employee.jobProfile?.id || null,
      profileTitle: record.employee.jobProfile?.title || 'Sin Perfil'
    };
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Panel de Control General</h1>
      </div>
      
      <DashboardClient 
        data={dashboardData} 
        sectors={sectors} 
        profiles={profiles} 
        isSector={isSector}
        lockedBase={forcedBase}
      />
    </div>
  );
}
