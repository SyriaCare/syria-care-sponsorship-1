-- Restore the permissions that 0020-0022 intend. On the live project the default grants had come back, so the
-- payment functions (meant for the server only) could be called with the public anon key.
revoke all on function public.pay_due(uuid), public.pay_payload(uuid), public.dd_plan(uuid) from public, anon, authenticated;
revoke all on function
  public.pay_link_resolve(text), public.pay_prepare(uuid, jsonb, int, text, uuid),
  public.online_payment_mark(text, text, text, text, text),
  public.online_payment_settle(text, numeric, text, text, text, timestamptz),
  public.dd_prepare(uuid, text, uuid), public.dd_set(text, text, text, text, text, text),
  public.dd_record(text, text, numeric, boolean, text, text, timestamptz), public.dd_sponsor(text)
  from public, anon, authenticated;
grant execute on function
  public.pay_link_resolve(text), public.pay_prepare(uuid, jsonb, int, text, uuid),
  public.online_payment_mark(text, text, text, text, text),
  public.online_payment_settle(text, numeric, text, text, text, timestamptz),
  public.dd_prepare(uuid, text, uuid), public.dd_set(text, text, text, text, text, text),
  public.dd_record(text, text, numeric, boolean, text, text, timestamptz), public.dd_sponsor(text)
  to service_role;

-- Signed-in users only (each of these also checks the caller inside).
revoke all on function public.pay_link_create(uuid, int), public.pay_due_mine(), public.otp_ok(), public.otp_uid(), public.otp_status() from public, anon;
grant execute on function public.pay_link_create(uuid, int), public.pay_due_mine(), public.otp_ok(), public.otp_uid(), public.otp_status() to authenticated;

-- Tables: row level security already blocks these; take the table rights away as well.
revoke all on public.pay_links, public.online_payments, public.direct_debits, public.direct_debit_charges,
  public.otp_config, public.login_otps, public.otp_sessions from anon, authenticated;
grant select (id, sponsor_id, order_number, amount, items, channel, via, status, transaction_id, payer_bank, last_error, created_at, paid_at)
  on public.online_payments to authenticated;
grant select (id, sponsor_id, order_number, amount, via, status, mandate_id, bank_status, last_error, created_at, updated_at, approved_at)
  on public.direct_debits to authenticated;
grant select on public.direct_debit_charges to authenticated;
