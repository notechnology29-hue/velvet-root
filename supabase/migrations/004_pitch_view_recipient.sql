-- 004_pitch_view_recipient.sql
-- Safe to run more than once.
-- Lets each pitch link carry a recipient label (for example "sol-flower") so views can be told apart.

alter table public.pitch_views add column if not exists recipient text;
