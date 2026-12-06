-- Remove the temporary trial and subscription fields while Nyro is in its free launch phase.
-- Safe to run whether the initial profile migration has already been applied or not.

drop index if exists public.profiles_trial_ends_at_idx;

alter table if exists public.profiles
  drop column if exists trial_started_at,
  drop column if exists trial_ends_at,
  drop column if exists subscription_status,
  drop column if exists subscription_ends_at;
