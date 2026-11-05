-- Seed data applied by `supabase db reset`.
--
-- The storage buckets are normally created from the [storage.buckets] section of
-- supabase/config.toml when the local stack starts. These inserts make the reset
-- self-contained in case the stack was started before the buckets were configured.

insert into storage.buckets (id, name, public)
values
    ('users', 'users', false),
    ('projects', 'projects', false)
on conflict (id) do nothing;
