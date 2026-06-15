create extension if not exists pgcrypto;

create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  created_at timestamptz not null default now()
);

create table sellers (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references users(id),
  name text not null,
  slug text unique not null,
  support_email text,
  created_at timestamptz not null default now()
);

create index sellers_owner_user_id_idx on sellers(owner_user_id);

create table stripe_webhook_configs (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id),
  webhook_url text not null,
  webhook_secret_encrypted text not null,
  mode text not null default 'live',
  active boolean not null default true,
  last_event_at timestamptz,
  created_at timestamptz not null default now()
);

create index stripe_webhook_configs_seller_id_idx on stripe_webhook_configs(seller_id);

create table products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id),
  filepass_product_id text unique not null,
  name text not null,
  slug text not null,
  description text,
  reference_price_cents integer,
  currency text not null default 'usd',
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  unique(seller_id, slug)
);

create index products_seller_id_idx on products(seller_id);

create table product_assets (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  storage_provider text not null default 'r2',
  bucket text not null,
  object_key text not null,
  original_filename text not null,
  content_type text,
  size_bytes bigint not null,
  checksum_sha256 text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index product_assets_product_id_idx on product_assets(product_id);

create table stripe_events (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id),
  stripe_event_id text not null,
  event_type text not null,
  livemode boolean not null,
  payload jsonb not null,
  signature_verified boolean not null default false,
  processing_status text not null default 'received',
  error_message text,
  created_at timestamptz not null default now(),
  unique(seller_id, stripe_event_id)
);

create index stripe_events_seller_id_idx on stripe_events(seller_id);

create table orders (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id),
  product_id uuid references products(id),
  stripe_event_id uuid references stripe_events(id),
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  buyer_email text not null,
  buyer_name text,
  amount_total_cents integer,
  currency text,
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

create index orders_seller_id_idx on orders(seller_id);
create index orders_buyer_email_idx on orders(buyer_email);

create table entitlements (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  product_id uuid not null references products(id),
  buyer_email text not null,
  status text not null default 'active',
  max_downloads integer not null default 5,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index entitlements_order_id_idx on entitlements(order_id);

create table download_links (
  id uuid primary key default gen_random_uuid(),
  entitlement_id uuid not null references entitlements(id),
  token_hash text unique not null,
  used_count integer not null default 0,
  max_uses integer not null default 5,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index download_links_entitlement_id_idx on download_links(entitlement_id);

create table download_events (
  id uuid primary key default gen_random_uuid(),
  download_link_id uuid references download_links(id),
  entitlement_id uuid not null references entitlements(id),
  product_asset_id uuid references product_assets(id),
  ip_hash text,
  user_agent text,
  status text not null,
  created_at timestamptz not null default now()
);

create index download_events_entitlement_id_idx on download_events(entitlement_id);

create table email_events (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id),
  order_id uuid references orders(id),
  recipient_email text not null,
  template text not null,
  provider_message_id text,
  status text not null default 'queued',
  error_message text,
  created_at timestamptz not null default now()
);

create index email_events_seller_id_idx on email_events(seller_id);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id),
  actor_user_id uuid references users(id),
  action text not null,
  target_type text,
  target_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_seller_id_idx on audit_logs(seller_id);
