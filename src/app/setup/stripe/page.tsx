import { CopyButton } from "@/components/copy-button";
import { demoProducts, demoSeller } from "@/lib/filepass/demo-data";
import { getAppBaseUrl } from "@/lib/env";

export default function StripeSetupPage() {
  const webhookUrl = `${getAppBaseUrl()}/api/webhooks/stripe/${demoSeller.id}`;
  const product = demoProducts[0];

  return (
    <main className="workspace">
      <section className="section-heading">
        <div>
          <h1>Stripe Setup</h1>
          <p>Copy the seller webhook URL and add the FilePass product metadata to a Stripe Payment Link or Checkout Session.</p>
        </div>
      </section>

      <section className="grid two">
        <div className="panel pad">
          <h2 style={{ marginTop: 0 }}>Webhook Endpoint</h2>
          <div className="code-line">
            <code>{webhookUrl}</code>
            <CopyButton value={webhookUrl} label="Copy webhook URL" />
          </div>

          <h2>Checkout Metadata</h2>
          <div className="code-line">
            <code>filepass_product_id={product.filepassProductId}</code>
            <CopyButton value={`filepass_product_id=${product.filepassProductId}`} label="Copy metadata" />
          </div>
        </div>

        <aside className="panel pad">
          <h2 style={{ marginTop: 0 }}>Live Fulfillment Gates</h2>
          <div className="timeline">
            <div className="timeline-item">
              <span className="timeline-icon">1</span>
              <div>
                <strong>Webhook secret saved</strong>
                <p className="muted" style={{ margin: "3px 0 0" }}>
                  The route verifies Stripe signatures before processing an event.
                </p>
              </div>
            </div>
            <div className="timeline-item">
              <span className="timeline-icon">2</span>
              <div>
                <strong>Metadata matched</strong>
                <p className="muted" style={{ margin: "3px 0 0" }}>
                  `filepass_product_id` maps the checkout session to a seller product.
                </p>
              </div>
            </div>
            <div className="timeline-item">
              <span className="timeline-icon">3</span>
              <div>
                <strong>Delivery created</strong>
                <p className="muted" style={{ margin: "3px 0 0" }}>
                  FilePass creates an order, entitlement, hashed token, and buyer email job.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
