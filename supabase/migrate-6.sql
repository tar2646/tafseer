-- استعادة النسخة الاحتياطية للأعضاء (للمدير فقط).
-- شغّل هذا الملف مرة واحدة في Supabase ← SQL Editor (بعد migrate-5.sql).
-- لا يحذف أي بيانات، ويمكن تشغيله أكثر من مرة.
--
-- الاستعادة لا تمسح شيئاً ولا تكتب فوق الأحدث:
--   • الخطط: تُستعاد فقط إن كانت النسخة أحدث مما في قاعدة البيانات أو كانت الخطة مفقودة.
--   • النتائج: تُضاف المفقودة فقط (المكرر يُتجاهل).
--   • الأعضاء: يُنشأ ملف العضو إن كان مفقوداً، بشرط أن حسابه (بريده وكلمة مروره) ما زال موجوداً.

create or replace function public.admin_restore(payload jsonb)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  n_prof int := 0; n_plans int := 0; n_res int := 0; n_staff int := 0; n_skip int := 0;
begin
  if public.my_role() is distinct from 'admin' then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  -- الأعضاء الذين لم يعد حسابهم موجوداً لا يمكن استعادة بياناتهم
  select count(*) into n_skip
  from jsonb_array_elements(coalesce(payload -> 'profiles', '[]')) p
  where not exists (select 1 from auth.users u where u.id = (p ->> 'id')::uuid);

  insert into public.profiles (id, name, email, status, created_at)
  select (p ->> 'id')::uuid, coalesce(left(p ->> 'name', 60), ''), lower(p ->> 'email'),
         coalesce(p ->> 'status', 'approved'), coalesce((p ->> 'created_at')::timestamptz, now())
  from jsonb_array_elements(coalesce(payload -> 'profiles', '[]')) p
  where exists (select 1 from auth.users u where u.id = (p ->> 'id')::uuid)
  on conflict (id) do nothing;
  get diagnostics n_prof = row_count;

  insert into public.plans (user_id, type, data, updated_at)
  select (x ->> 'user_id')::uuid, x ->> 'type', x -> 'data', coalesce((x ->> 'updated_at')::timestamptz, now())
  from jsonb_array_elements(coalesce(payload -> 'plans', '[]')) x
  where exists (select 1 from auth.users u where u.id = (x ->> 'user_id')::uuid)
  on conflict (user_id, type) do update
    set data = excluded.data, updated_at = excluded.updated_at
    where public.plans.updated_at < excluded.updated_at;
  get diagnostics n_plans = row_count;

  insert into public.quiz_results (id, user_id, kind, scope, correct, total, points, taken_at)
  select (r ->> 'id')::uuid, (r ->> 'user_id')::uuid, r ->> 'kind', coalesce(r ->> 'scope', ''),
         (r ->> 'correct')::int, (r ->> 'total')::int, (r ->> 'points')::int, (r ->> 'taken_at')::timestamptz
  from jsonb_array_elements(coalesce(payload -> 'quiz_results', '[]')) r
  where exists (select 1 from auth.users u where u.id = (r ->> 'user_id')::uuid)
  on conflict (id) do nothing;
  get diagnostics n_res = row_count;

  insert into public.staff (email, role)
  select lower(s ->> 'email'), s ->> 'role'
  from jsonb_array_elements(coalesce(payload -> 'staff', '[]')) s
  where s ->> 'role' in ('admin', 'supervisor')
  on conflict (email) do nothing;
  get diagnostics n_staff = row_count;

  return jsonb_build_object('profiles', n_prof, 'plans', n_plans, 'results', n_res, 'staff', n_staff, 'skipped_members', n_skip);
end $$;
revoke all on function public.admin_restore(jsonb) from public;
grant execute on function public.admin_restore(jsonb) to authenticated;
