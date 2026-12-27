create table if not exists bpe_blinders_research (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  rank_in_category int not null,
  title text not null,
  channel text not null,
  views bigint not null,
  uploaded_at date,
  length_label text,
  is_short boolean not null default false,
  video_url text not null,
  pull_date date not null default '2026-12-26',
  promoted_content_id uuid references bpe_content_items(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists bpe_blinders_research_category_idx
  on bpe_blinders_research (category, views desc);
