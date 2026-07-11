-- Account deletion must also remove the user's feedback, so the Privacy
-- Policy's "everything is permanently deleted" promise is actually true.
-- (feedback.user_id is ON DELETE SET NULL, so it would otherwise survive.)

create or replace function public.delete_user()
returns void as $$
begin
  -- Remove feedback the user submitted while signed in
  delete from public.feedback where user_id = auth.uid();
  -- Deleting the auth user cascades to profiles → lists → recommendations,
  -- and to library_items / user_badges via profiles(id) on delete cascade.
  delete from auth.users where id = auth.uid();
end;
$$ language plpgsql security definer set search_path = '';

revoke execute on function public.delete_user() from anon;
grant execute on function public.delete_user() to authenticated;
