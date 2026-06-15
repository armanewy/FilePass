import { SellerWorkspace } from "@/components/seller-workspace";
import { getAppBaseUrl } from "@/lib/env";

export default function Home() {
  return <SellerWorkspace appBaseUrl={getAppBaseUrl()} />;
}
