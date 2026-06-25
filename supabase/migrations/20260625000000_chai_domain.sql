-- CHAI Clone — Characters, Conversations, Messages schema
-- Add this migration after the base init migration.

-- ── Characters ────────────────────────────────────────────────────────────────

create table if not exists characters (
    id              uuid primary key default gen_random_uuid(),
    user_id         uuid references auth.users(id) on delete cascade,   -- null = official
    name            text not null,
    tagline         text not null default '',
    description     text,
    personality     text not null default '',
    backstory       text,
    category        text not null default 'romance',
    avatar_emoji    text not null default '😊',
    avatar_color    text not null default '#7c3aed',
    system_prompt   text not null default '',
    greeting        text not null default '',
    tags            text[] not null default '{}',
    is_official     boolean not null default false,
    is_trending     boolean not null default false,
    is_featured     boolean not null default false,
    chat_count      bigint not null default 0,
    likes           bigint not null default 0,
    creator_name    text not null default 'Unknown',
    deleted_at      timestamptz,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

alter table characters enable row level security;

-- Anyone can read official + non-deleted characters
create policy "Anyone can read official characters"
    on characters for select
    using (is_official = true and deleted_at is null);

-- Users can read their own custom characters
create policy "Users can read own characters"
    on characters for select
    using (auth.uid() = user_id and deleted_at is null);

-- Users can insert their own characters
create policy "Users can insert own characters"
    on characters for insert
    with check (auth.uid() = user_id);

-- Users can update/delete their own characters
create policy "Users can update own characters"
    on characters for update
    using (auth.uid() = user_id);

create trigger set_characters_updated_at
    before update on characters
    for each row execute function set_updated_at();

-- ── Conversations ─────────────────────────────────────────────────────────────

create table if not exists conversations (
    id              uuid primary key default gen_random_uuid(),
    user_id         uuid references auth.users(id) on delete cascade not null,
    character_id    uuid references characters(id) on delete cascade not null,
    last_message    text,
    last_message_at timestamptz not null default now(),
    message_count   integer not null default 0,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now(),
    unique (user_id, character_id)
);

alter table conversations enable row level security;

create policy "Users can read own conversations"
    on conversations for select
    using (auth.uid() = user_id);

create policy "Users can insert own conversations"
    on conversations for insert
    with check (auth.uid() = user_id);

create policy "Users can update own conversations"
    on conversations for update
    using (auth.uid() = user_id);

create policy "Users can delete own conversations"
    on conversations for delete
    using (auth.uid() = user_id);

create trigger set_conversations_updated_at
    before update on conversations
    for each row execute function set_updated_at();

-- ── Messages ──────────────────────────────────────────────────────────────────

create table if not exists messages (
    id              uuid primary key default gen_random_uuid(),
    conversation_id uuid references conversations(id) on delete cascade not null,
    user_id         uuid references auth.users(id) on delete cascade not null,
    role            text not null check (role in ('user', 'assistant')),
    content         text not null,
    created_at      timestamptz not null default now()
);

alter table messages enable row level security;

create policy "Users can read own messages"
    on messages for select
    using (auth.uid() = user_id);

create policy "Users can insert own messages"
    on messages for insert
    with check (auth.uid() = user_id);

-- ── Indexes for performance ───────────────────────────────────────────────────

create index if not exists characters_official_idx on characters (is_official) where deleted_at is null;
create index if not exists characters_trending_idx on characters (is_trending) where deleted_at is null;
create index if not exists characters_category_idx on characters (category) where deleted_at is null;
create index if not exists conversations_user_idx on conversations (user_id, last_message_at desc);
create index if not exists messages_conv_idx on messages (conversation_id, created_at asc);
