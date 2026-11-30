import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUniqueActiveProfiles } from "@/lib/profileUtils";
import { getCurrentRole, isSectorRole, getSectorIdFromRole, getAllowedSectorNames } from "@/lib/auth";
import { DeleteEmployeeButton } from "./DeleteEmployeeButton";
import { BASES_OPERATIVAS, formatEmployeeName, isSviaSectorOrBase } from "@/lib/constants";
import { SectorAndProfileSelects } from "@/components/SectorAndProfileSelects";
import { mergeTwoEmployees } from "@/lib/employeeMerge";

export default async function EditarPersonalPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>, 
  searchParams: Promise<{ error?: string }> 
}) {
  const { id } = await params;
  const sp = await searchParams;
  const empId = parseInt(id);
  const role = await getCurrentRole();
  const isSector = await isSectorRole(role);
  const mySectorId = await getSectorIdFromRole(role);

  let mySector = null;
  if (isSector && mySectorId) {
    mySector = await prisma.sector.findUnique({ where: { id: mySectorId } });
  }

  const isComercialSector = isSector && mySector?.name.toLowerCase().includes('comercial');
  const isSviaSector = isSector && isSviaSectorOrBase(mySector?.name);
  const isAdminOrRRHH = ['ADMIN', 'SGI', 'RRHH'].includes(role);

  const empleado = await prisma.employee.findUnique({
    where: { id: empId },
    include: { 
      sector: true,
      jobProfile: true,
      pendingTransfers: {
        where: { status: 'COMPLETED' },
        orderBy: { completedAt: 'desc' },
        include: {
          sourceSector: true,
          sourceProfile: true,
          targetSector: true,
          targetProfile: true
        }
      }
    }
  });

  if (!empleado) {
    return <div>Empleado no encontrado</div>;
  }

  // Restricción de permisos: si es usuario sectorial, puede modificar si es Comercial o SVIA sobre su propio personal
  if (isSector) {
    const canEditComercial = isComercialSector && empleado.sector.name.toLowerCase().includes('comercial') && empleado.sectorId === mySectorId;
    const canEditSvia = isSviaSector && (isSviaSectorOrBase(empleado.sector.name) || isSviaSectorOrBase(empleado.baseOperativa));
    if (!canEditComercial && !canEditSvia) {
      redirect('/personal');
    }
  }

  let allowedSectors: string[] | null = null;
  if (isSector && mySector) {
    allowedSectors = await getAllowedSectorNames(role, mySector.name);
  }

  const sectores = await prisma.sector.findMany({ orderBy: { name: 'asc' } });
  const perfiles = await getUniqueActiveProfiles(allowedSectors);

  const isEmpComercial = empleado.sector.name.toLowerCase().includes('comercial');

  async function updateEmpleado(formData: FormData) {
    "use server"
    const rawName = (formData.get("name") as string)?.trim();
    const name = formatEmployeeName(rawName);
    const legajo = (formData.get("legajo") as string)?.trim();
    const rawSectorId = formData.get("sectorId") as string;
    const sectorId = isComercialSector ? empleado!.sectorId : parseInt(rawSectorId);
    const jobProfileId = formData.get("jobProfileId") ? parseInt(formData.get("jobProfileId") as string) : null;
    const baseOperativa = (formData.get("baseOperativa") as string) || null;
    const dni = (formData.get("dni") as string)?.trim() || null;

    let isDuplicate = false;
    try {
      await prisma.employee.update({
        where: { id: empId },
        data: {
          name,
          legajo,
          sectorId,
          jobProfileId,
          baseOperativa,
          dni
        }
      });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        const existing = await prisma.employee.findUnique({ where: { legajo } });
        if (existing && existing.id !== empId) {
          // Unificar automáticamente ambos registros conservando todo el historial de capacitaciones del otro sector
          await mergeTwoEmployees(empId, existing.id, legajo);
          await prisma.employee.update({
            where: { id: empId },
            data: {
              name,
              legajo,
              sectorId,
              jobProfileId,
              baseOperativa,
              dni
            }
          });
        } else {
          isDuplicate = true;
        }
      } else {
        throw e;
      }
    }

    if (isDuplicate) {
      redirect(`/personal/${empId}/editar?error=legajo_exists`);
    }

    redirect('/personal');
  }

  async function deleteEmpleado() {
    "use server"
    try {
      // Solo administradores/RRHH pueden borrar definitivamente
      const currentRole = await getCurrentRole();
      if (!['ADMIN', 'SGI', 'RRHH'].includes(currentRole)) return;

      await prisma.employeeTrainingRecord.deleteMany({ where: { employeeId: empId } });
      await prisma.pendingTransfer.deleteMany({ where: { employeeId: empId } });
      await prisma.employee.delete({
        where: { id: empId }
      });
    } catch (e) {
      console.error("Error al eliminar empleado:", e);
    }
    
    redirect('/personal');
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Modificar Empleado</h1>
        <Link href="/personal" className="btn btn-secondary">
          Volver a la Nómina
        </Link>
      </div>

      {sp.error === 'legajo_exists' && (
        <div style={{ color: 'red', marginBottom: '1rem', padding: '1rem', backgroundColor: '#fee2e2', borderRadius: '4px', border: '1px solid #fca5a5' }}>
          <strong>Error:</strong> El legajo ingresado ya está asignado a otro empleado.
        </div>
      )}

      <div className="card" style={{ maxWidth: '600px' }}>
        <form action={updateEmpleado} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label">Nombre Completo</label>
            <input type="text" name="name" className="form-input" defaultValue={empleado.name} required />
          </div>

          <div className="form-group">
            <label className="form-label">Legajo</label>
            <input type="text" name="legajo" className="form-input" defaultValue={empleado.legajo} required />
          </div>

          {isEmpComercial && (
            <div className="form-group">
              <label className="form-label">DNI</label>
              <input 
                type="text" 
                name="dni" 
                className="form-input" 
                defaultValue={empleado.dni || ''} 
                placeholder="Ej: 35123456" 
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Base Operativa</label>
            <select name="baseOperativa" className="form-input" defaultValue={empleado.baseOperativa || ''}>
              <option value="">-- Sin base asignada --</option>
              {BASES_OPERATIVAS.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <SectorAndProfileSelects
            sectores={sectores}
            perfiles={perfiles}
            defaultSectorId={empleado.sectorId}
            defaultJobProfileId={empleado.jobProfileId}
            lockedSector={isComercialSector ? { id: empleado.sectorId, name: empleado.sector.name } : null}
            mode="edit"
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
            <div>
              {isAdminOrRRHH && (
                <DeleteEmployeeButton deleteAction={deleteEmpleado} />
              )}
            </div>
            <button type="submit" className="btn btn-primary">
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
