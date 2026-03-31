create table app_logs (
                          id          uuid primary key default gen_random_uuid(),
                          level       text not null check (level in ('debug','info','warn','error','fatal')),
                          event       text not null,
                          message     text,
                          context     jsonb,
                          user_id     uuid references auth.users(id) on delete set null,
                          request_id  text,
                          environment text default 'production',
                          created_at  timestamptz default now()
);

-- Index for common queries
create index on app_logs (level, created_at desc);
create index on app_logs (user_id, created_at desc);
create index on app_logs (request_id);
create index on app_logs (event);

-- RLS: nobody can read/write except service role
alter table app_logs enable row level security;