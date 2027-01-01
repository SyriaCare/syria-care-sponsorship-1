-- Profile photos: private files under orphans/<orphan id>/. Staff policies already exist (0004);
-- this lets a sponsor see the photo of a child they sponsor, and limits what can be stored.
update storage.buckets
set file_size_limit = 5 * 1024 * 1024,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'orphan-photos';

create policy orphan_photos_sponsor_read on storage.objects for select to authenticated
  using (
    bucket_id = 'orphan-photos'
    and (storage.foldername(name))[1] = 'orphans'
    and (storage.foldername(name))[2] ~ '^[0-9a-f-]{36}$'
    and public.is_my_orphan(((storage.foldername(name))[2])::uuid)
  );
