import Landing from "@/components/Landing";
import { clubs } from "@/data/clubs";
import { withRemoteAll } from "@/lib/remote";

export default async function Home() {
  const withData = await withRemoteAll(clubs); // badges for the 3D crests and cards
  return <Landing clubs={withData} />;
}
