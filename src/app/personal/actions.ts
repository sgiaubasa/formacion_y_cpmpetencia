"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function quickUpdateEmployeeProfileAndBase(
  employeeId: number,
  jobProfileId: number | null,
  baseOperativa?: string | null
) {
  try {
    const dataToUpdate: any = {
      jobProfileId
    };
    if (baseOperativa !== undefined) {
      dataToUpdate.baseOperativa = baseOperativa || null;
    }

    await prisma.employee.update({
      where: { id: employeeId },
      data: dataToUpdate
    });

    revalidatePath("/personal");
    revalidatePath("/plan-anual");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("Error updating employee profile/base:", err);
    return { ok: false };
  }
}
