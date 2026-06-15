"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Copy,
  Download,
  FileArchive,
  MailCheck,
  PackagePlus,
  RefreshCw,
  ShieldCheck,
  UploadCloud,
  Webhook
} from "lucide-react";
import {
  DEMO_DOWNLOAD_TOKEN,
  demoAssets,
  demoOrders,
  demoProducts,
  demoSeller,
  demoTimeline
} from "@/lib/filepass/demo-data";
import type { FilePassOrder, Product, ProductAsset, ProductStatus } from "@/lib/filepass/types";
import { createClientId, formatBytes, formatCurrency } from "@/lib/filepass/ui";

type SellerWorkspaceProps = {
  appBaseUrl: string;
};

export function SellerWorkspace({ appBaseUrl }: SellerWorkspaceProps) {
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [assets, setAssets] = useState<ProductAsset[]>(demoAssets);
  const [orders, setOrders] = useState<FilePassOrder[]>(demoOrders);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    referencePrice: "19",
    status: "draft" as ProductStatus
  });
  const [uploadTarget, setUploadTarget] = useState(demoProducts[0]?.id ?? "");

  const liveProducts = products.filter((product) => product.status === "live").length;
  const fulfilledOrders = orders.filter((order) => order.deliveryStatus === "delivered").length;
  const totalDownloads = orders.reduce((total, order) => total + order.downloadCount, 0);
  const webhookUrl = `${appBaseUrl}/api/webhooks/stripe/${demoSeller.id}`;
  const selectedProduct = products.find((product) => product.id === uploadTarget) ?? products[0];

  const storageTotal = useMemo(() => assets.reduce((total, asset) => total + asset.sizeBytes, 0), [assets]);

  function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const product: Product = {
      id: createClientId("prod"),
      sellerId: demoSeller.id,
      filepassProductId: createClientId("fp_prod"),
      name: form.name.trim(),
      slug: form.slug.trim(),
      referencePriceCents: Math.round((Number.parseFloat(form.referencePrice) || 0) * 100),
      currency: "usd",
      status: form.status,
      createdAt: new Date()
    };

    if (!product.name || !product.slug) {
      return;
    }

    setProducts((current) => [product, ...current]);
    setUploadTarget(product.id);
    setForm({ name: "", slug: "", referencePrice: "19", status: "draft" });
  }

  function registerUpload(file: File | null) {
    if (!file || !selectedProduct) {
      return;
    }

    const asset: ProductAsset = {
      id: createClientId("asset"),
      productId: selectedProduct.id,
      objectKey: `${demoSeller.id}/${selectedProduct.filepassProductId}/${file.name}`,
      originalFilename: file.name,
      contentType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      checksumSha256: "local-preview",
      active: true,
      createdAt: new Date()
    };

    setAssets((current) => [asset, ...current.filter((item) => item.productId !== selectedProduct.id)]);
  }

  function resendAccess(order: FilePassOrder) {
    setOrders((current) =>
      current.map((item) =>
        item.id === order.id
          ? {
              ...item,
              deliveryStatus: "delivered",
              lastEvent: "Fresh download link queued",
              updatedAt: new Date()
            }
          : item
      )
    );
  }

  return (
    <main className="workspace">
      <section className="section-heading">
        <div>
          <h1>{demoSeller.name}</h1>
          <p>Stripe fulfillment workspace for products, private assets, buyer delivery, and support resends.</p>
        </div>
        <div className="split-actions">
          <a className="button secondary" href={`/d/${DEMO_DOWNLOAD_TOKEN}`}>
            <Download size={16} aria-hidden="true" />
            Demo delivery
          </a>
          <a className="button" href="/setup/stripe">
            <Webhook size={16} aria-hidden="true" />
            Stripe setup
          </a>
        </div>
      </section>

      <section className="grid metrics" aria-label="Seller metrics">
        <Metric label="Live products" value={liveProducts.toString()} />
        <Metric label="Fulfilled orders" value={fulfilledOrders.toString()} />
        <Metric label="Downloads" value={totalDownloads.toString()} />
        <Metric label="Stored assets" value={formatBytes(storageTotal)} />
      </section>

      <section className="grid two">
        <div className="grid">
          <section className="panel pad">
            <div className="toolbar">
              <h2 style={{ margin: 0 }}>Products</h2>
              <span className="badge live">
                <ShieldCheck size={14} aria-hidden="true" />
                Metadata ready
              </span>
            </div>
            <form className="form-grid" onSubmit={createProduct} style={{ marginTop: 16 }}>
              <div className="field">
                <label htmlFor="name">Product name</label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Founder OS template"
                />
              </div>
              <div className="field">
                <label htmlFor="slug">Slug</label>
                <input
                  id="slug"
                  value={form.slug}
                  onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
                  placeholder="founder-os"
                />
              </div>
              <div className="field">
                <label htmlFor="price">Reference price (USD)</label>
                <input
                  id="price"
                  inputMode="decimal"
                  value={form.referencePrice}
                  onChange={(event) => setForm((current) => ({ ...current, referencePrice: event.target.value }))}
                />
              </div>
              <div className="field">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, status: event.target.value as ProductStatus }))
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="live">Live</option>
                </select>
              </div>
              <div className="split-actions">
                <button className="button" type="submit">
                  <PackagePlus size={16} aria-hidden="true" />
                  Create
                </button>
              </div>
            </form>

            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>FilePass ID</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Asset</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const asset = assets.find((item) => item.productId === product.id);

                    return (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>
                          <code>{product.filepassProductId}</code>
                        </td>
                        <td>{formatCurrency(product.referencePriceCents, product.currency)}</td>
                        <td>
                          <span className={`badge ${product.status}`}>{product.status}</span>
                        </td>
                        <td>{asset ? asset.originalFilename : "No file"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel pad">
            <div className="toolbar">
              <h2 style={{ margin: 0 }}>Order Log</h2>
              <span className="badge">{orders.length} orders</span>
            </div>
            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table>
                <thead>
                  <tr>
                    <th>Buyer</th>
                    <th>Product</th>
                    <th>Stripe session</th>
                    <th>Downloads</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const product = products.find((item) => item.id === order.productId);

                    return (
                      <tr key={order.id}>
                        <td>{order.buyerEmail}</td>
                        <td>{product?.name ?? "Unknown product"}</td>
                        <td>
                          <code>{order.stripeCheckoutSessionId}</code>
                        </td>
                        <td>{order.downloadCount}</td>
                        <td>
                          <span className={`badge ${order.deliveryStatus === "failed" ? "failed" : "live"}`}>
                            {order.deliveryStatus}
                          </span>
                        </td>
                        <td>
                          <button
                            className="icon-button secondary"
                            type="button"
                            onClick={() => resendAccess(order)}
                            title="Resend access"
                            aria-label="Resend access"
                          >
                            <RefreshCw size={16} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="grid">
          <section className="panel pad">
            <h2 style={{ marginTop: 0 }}>Private File</h2>
            <div className="field">
              <label htmlFor="upload-product">Product</label>
              <select id="upload-product" value={uploadTarget} onChange={(event) => setUploadTarget(event.target.value)}>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            <label className="button secondary" style={{ marginTop: 12 }}>
              <UploadCloud size={16} aria-hidden="true" />
              Select file
              <input
                type="file"
                onChange={(event) => registerUpload(event.currentTarget.files?.[0] ?? null)}
                style={{ display: "none" }}
              />
            </label>
            {selectedProduct ? (
              <div className="timeline" style={{ marginTop: 16 }}>
                {assets
                  .filter((asset) => asset.productId === selectedProduct.id)
                  .map((asset) => (
                    <div className="timeline-item" key={asset.id}>
                      <span className="timeline-icon">
                        <FileArchive size={15} aria-hidden="true" />
                      </span>
                      <div>
                        <strong>{asset.originalFilename}</strong>
                        <p className="muted" style={{ margin: "3px 0 0" }}>
                          {formatBytes(asset.sizeBytes)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            ) : null}
          </section>

          <section className="panel pad">
            <h2 style={{ marginTop: 0 }}>Stripe Fulfillment</h2>
            <div className="timeline">
              <CopyLine label="Webhook" value={webhookUrl} />
              <CopyLine label="Metadata key" value="filepass_product_id" />
              <CopyLine label="Demo product" value={products[0]?.filepassProductId ?? ""} />
            </div>
          </section>

          <section className="panel pad">
            <h2 style={{ marginTop: 0 }}>Event Timeline</h2>
            <div className="timeline">
              {demoTimeline.map((item) => (
                <div className="timeline-item" key={item.id}>
                  <span className="timeline-icon">
                    {item.type === "email" ? <MailCheck size={15} aria-hidden="true" /> : <Webhook size={15} aria-hidden="true" />}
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
          </section>
        </aside>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel pad metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function CopyLine({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div>
      <span className="muted">{label}</span>
      <div className="code-line" style={{ marginTop: 5 }}>
        <code>{value}</code>
        <button className="icon-button secondary" type="button" onClick={copy} title={`Copy ${label}`} aria-label={`Copy ${label}`}>
          <Copy size={16} aria-hidden="true" />
        </button>
      </div>
      {copied ? <span className="muted">Copied</span> : null}
    </div>
  );
}
