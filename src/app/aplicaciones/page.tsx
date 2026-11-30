import { getCurrentRole } from "@/lib/auth";
import OtherAppsClient from "./OtherAppsClient";

export default async function OtrasAplicacionesPage() {
  const role = await getCurrentRole();
  const isSGI = role === "SGI";

  return <OtherAppsClient isSGI={isSGI} />;
}
