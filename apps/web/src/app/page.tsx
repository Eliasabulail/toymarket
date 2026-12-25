import { HomeScreen } from "@/screens/HomeScreen";

export const dynamic = "force-dynamic";

export default function Page({ searchParams }: { searchParams: Promise<{ age?: string }> }) {
  return <HomeScreen searchParams={searchParams} />;
}
