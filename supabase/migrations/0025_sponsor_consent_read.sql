-- Sponsor portal: a sponsor may READ (never write) the consent records they have signed themselves.
drop policy if exists consent_requests_sponsor_read on public.consent_requests;
create policy consent_requests_sponsor_read on public.consent_requests for select to authenticated
  using (status = 'signed' and sponsor_id in (select s.id from public.sponsors s where s.user_id = (select auth.uid())));
