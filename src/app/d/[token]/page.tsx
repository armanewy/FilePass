import Link from "next/link";
import { Download, LockKeyhole } from "lucide-react";
import { getDemoDeliveryByToken } from "@/lib/filepass/demo-server";

type DeliveryPageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function DeliveryPage({ params }: DeliveryPageProps) {
  const { token } = await params;
  const delivery = getDemoDeliveryByToken(token);

  if (!delivery) {
    return (
      <main className="buyer-card panel pad">
        <span className="badge failed">Invalid link</span>
        <h1>Download unavailable</h1>
        <p className="muted">This delivery link is expired, revoked, or unknown.</p>
        <Link className="button secondary" href="/">
          Back to FilePass
        </Link>
      </main>
    );
  }

  return (
    <main className="buyer-card panel pad">
      <span className="badge live">
        <LockKeyhole size={14} aria-hidden="true" />
        Secure delivery
      </span>
      <h1>{delivery.product.name}</h1>
      <p className="muted">{delivery.asset.originalFilename}</p>
      <div className="split-actions" style={{ marginTop: 20 }}>
        <a className="button" href={`/api/download/${token}`}>
          <Download size={16} aria-hidden="true" />
          Download
        </a>
        <Link className="button secondary" href="/">
          Seller dashboard
        </Link>
      </div>
      <p className="muted" style={{ marginTop: 20 }}>
        This link allows {delivery.link.maxUses} downloads and expires at{" "}
        {new Intl.DateTimeFormat("en", {
          dateStyle: "medium",
          timeStyle: "short"
        }).format(delivery.link.expiresAt)}.
      </p>
    </main>
  );
}
