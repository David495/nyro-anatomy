-- Allow students to edit only their own academic profile fields.
-- Subscription, trial, and account-type fields remain server-controlled.

drop policy if exists "Students can update their own profile" on public.profiles;
create policy "Students can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke update on public.profiles from authenticated;
grant update (full_name, university, faculty, department, academic_level)
  on public.profiles to authenticated;
