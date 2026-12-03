import { LocationIndex } from "@/components/site/screens";
import { getLang } from "@/server/queries";

export const metadata = { title: "City-wise News", description: "News by city.", alternates: { canonical: "/cities" } };

export default async function Page() {
  return <LocationIndex type="city" lang={await getLang()} />;
}
