import { AlertTriangle, CheckCircle2, MailCheck, Webhook } from "lucide-react";
import { demoOrders, demoProducts, demoSeller, demoTimeline } from "@/lib/filepass/demo-data";

export default function AdminPage() {
  const failedEvents = demoTimeline.filter((item) => item.status === "failed").length;

  return (
    <main className="workspace">
      <section className="section-heading">
        <div>
          <h1>Admin</h1>
          <p>Operational view for seller setup, webhook processing, delivery email, and support queues.</p>
        </div>
      </section>

      <section className="grid metrics" aria-label="Admin metrics">
        <div className="panel pad metric">
          <span>Sellers</span>
          <strong>1</strong>
        </div>
        <div className="panel pad metric">
          <span>Products</span>
          <strong>{demoProducts.length}</strong>
        </div>
        <div className="panel pad metric">
          <span>Orders</span>
          <strong>{demoOrders.length}</strong>
        </div>
        <div className="panel pad metric">
          <span>Failures</span>
          <strong>{failedEvents}</strong>
        </div>
      </section>

      <section className="grid two">
        <div className="panel pad">
          <div className="toolbar">
            <h2>Fulfillment Timeline</h2>
            <span className="badge live">
              <CheckCircle2 size={14} aria-hidden="true" />
              Demo stream
            </span>
          </div>
          <div className="timeline" style={{ marginTop: 16 }}>
            {demoTimeline.map((item) => (
              <div className="timeline-item" key={item.id}>
                <span className="timeline-icon">
                  {item.status === "failed" ? (
                    <AlertTriangle size={15} aria-hidden="true" />
                  ) : item.type === "email" ? (
                    <MailCheck size={15} aria-hidden="true" />
                  ) : (
                    <Webhook size={15} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <p className="muted" style={{ margin: "3px 0 0" }}>
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="panel pad">
          <h2 style={{ marginTop: 0 }}>Seller</h2>
          <div className="timeline">
            <div>
              <span className="muted">Name</span>
              <p style={{ margin: "4px 0 0" }}>{demoSeller.name}</p>
            </div>
            <div>
              <span className="muted">Support email</span>
              <p style={{ margin: "4px 0 0" }}>{demoSeller.supportEmail}</p>
            </div>
            <div>
              <span className="muted">Webhook endpoint</span>
              <p style={{ margin: "4px 0 0", overflowWrap: "anywhere" }}>
                /api/webhooks/stripe/{demoSeller.id}
              </p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
