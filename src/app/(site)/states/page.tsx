import { LocationIndex } from "@/components/site/screens";
import { getLang } from "@/server/queries";

export const metadata = { title: "State-wise News", description: "News by Indian state and union territory.", alternates: { canonical: "/states" } };

export default async function Page() {
  return <LocationIndex type="state" lang={await getLang()} />;
}
