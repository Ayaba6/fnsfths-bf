-- =====================================================================
-- FNSFTHS-BF — Sécurité (RLS), annuaire public, cotisations, boutique
-- À exécuter UNE fois dans Supabase > SQL Editor (rôle postgres).
-- Le script est idempotent : il peut être relancé sans casser les données.
-- =====================================================================

begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Fonctions d'identité (SECURITY DEFINER : évitent la récursion RLS)
-- ---------------------------------------------------------------------
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select lower(trim(role::text)) from public.user_roles where user_id = auth.uid() limit 1
$$;

create or replace function public.app_org() returns uuid
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select organisation_id::uuid from public.user_roles
      where user_id = auth.uid() and organisation_id is not null limit 1),
    (select id from public.organisations
      where user_id = auth.uid() and coalesce(statut, '') <> 'supprime'
      order by created_at limit 1)
  )
$$;

create or replace function public.app_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() = 'admin_federation', false)
$$;

create or replace function public.app_parent_org(p_org uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select parent_id from public.organisations where id = p_org
$$;

-- Vrai si la ligne (association, réseau) est dans le périmètre de l'utilisateur
create or replace function public.app_in_scope(p_association uuid, p_reseau uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select case public.app_role()
    when 'admin_federation' then true
    when 'reseau' then
      p_reseau = public.app_org()
      or p_association in (select id from public.organisations where parent_id = public.app_org())
    when 'association' then p_association = public.app_org()
    else false
  end
$$;

create or replace function public.app_jwt_role() returns text
language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '')
$$;

-- ---------------------------------------------------------------------
-- 2. Purge des anciennes politiques (trop permissives) sur nos tables
-- ---------------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('praticiens','organisations','user_roles','users',
                        'attestations_config','lettres_administratives')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.praticiens              enable row level security;
alter table public.organisations           enable row level security;
alter table public.user_roles              enable row level security;
alter table public.attestations_config     enable row level security;
alter table public.lettres_administratives enable row level security;
alter table if exists public.users         enable row level security;

-- Plus aucun mot de passe stocké en clair
alter table public.organisations drop column if exists password_temp;

-- ---------------------------------------------------------------------
-- 3. user_roles : personne ne peut s'attribuer un rôle lui-même
-- ---------------------------------------------------------------------
create policy user_roles_lecture on public.user_roles
  for select to authenticated using (user_id = auth.uid() or public.app_is_admin());
create policy user_roles_admin on public.user_roles
  for all to authenticated using (public.app_is_admin()) with check (public.app_is_admin());

create or replace function public.guard_user_roles() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.app_jwt_role() = 'service_role' or session_user in ('postgres','supabase_admin') then
    return new;
  end if;
  -- Ligne créée par un trigger d'inscription (GoTrue) : ignorée, le rôle
  -- est attribué uniquement par la fonction serveur « gestion-comptes ».
  if session_user = 'supabase_auth_admin' then
    return null;
  end if;
  if public.app_is_admin() then
    return new;
  end if;
  raise exception 'Attribution de rôle non autorisée';
end $$;

drop trigger if exists trg_guard_user_roles on public.user_roles;
create trigger trg_guard_user_roles before insert or update on public.user_roles
  for each row execute function public.guard_user_roles();

-- Table users (si elle existe) : chacun voit sa ligne, l'admin voit tout
do $$
begin
  if to_regclass('public.users') is not null then
    execute 'create policy users_lecture on public.users for select to authenticated
             using (id = auth.uid() or public.app_is_admin())';
    execute 'create policy users_admin on public.users for all to authenticated
             using (public.app_is_admin()) with check (public.app_is_admin())';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 4. Organisations (réseaux / associations)
-- ---------------------------------------------------------------------
create policy organisations_lecture on public.organisations
  for select to authenticated using (
    public.app_is_admin()
    or id = public.app_org()
    or parent_id = public.app_org()
    or id = public.app_parent_org(public.app_org())
  );
create policy organisations_maj_propre on public.organisations
  for update to authenticated
  using (public.app_is_admin() or id = public.app_org())
  with check (public.app_is_admin() or id = public.app_org());
create policy organisations_admin_insert on public.organisations
  for insert to authenticated with check (public.app_is_admin());
create policy organisations_admin_delete on public.organisations
  for delete to authenticated using (public.app_is_admin());

create or replace function public.guard_organisations() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.app_jwt_role() = 'service_role' or auth.uid() is null or public.app_is_admin() then
    return new;
  end if;
  if new.type is distinct from old.type or new.parent_id is distinct from old.parent_id
     or new.statut is distinct from old.statut or new.user_id is distinct from old.user_id then
    raise exception 'Seule la fédération peut modifier le type, le rattachement ou le statut';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_organisations on public.organisations;
create trigger trg_guard_organisations before update on public.organisations
  for each row execute function public.guard_organisations();

-- ---------------------------------------------------------------------
-- 5. Praticiens : périmètre par rôle + circuit de validation
-- ---------------------------------------------------------------------
create sequence if not exists public.praticien_numero_seq;

create or replace function public.praticiens_avant_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_role text := public.app_role();
begin
  if v_role = 'association' then
    new.association_id := public.app_org();
    new.reseau_id := public.app_parent_org(new.association_id);
    new.statut := 'en_attente';
  elsif v_role = 'reseau' then
    if new.association_id is not null
       and public.app_parent_org(new.association_id) is distinct from public.app_org() then
      raise exception 'Association hors de votre réseau';
    end if;
    new.reseau_id := public.app_org();
    new.statut := 'en_attente';
  else
    if new.association_id is not null and new.reseau_id is null then
      new.reseau_id := public.app_parent_org(new.association_id);
    end if;
    new.statut := coalesce(nullif(new.statut, ''), 'en_attente');
  end if;
  if coalesce(new.numero_adherent, '') = '' then
    new.numero_adherent := 'FNSFTHS-' || to_char(now(), 'YYYY') || '-'
      || lpad(nextval('public.praticien_numero_seq')::text, 5, '0');
  end if;
  return new;
end $$;

drop trigger if exists trg_praticiens_avant_insert on public.praticiens;
create trigger trg_praticiens_avant_insert before insert on public.praticiens
  for each row execute function public.praticiens_avant_insert();

create or replace function public.praticiens_avant_update() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_role text := public.app_role();
begin
  if public.app_jwt_role() = 'service_role' or auth.uid() is null or v_role = 'admin_federation' then
    return new;
  end if;
  if new.association_id is distinct from old.association_id
     or new.reseau_id is distinct from old.reseau_id
     or new.numero_adherent is distinct from old.numero_adherent then
    raise exception 'Rattachement et numéro d''adhérent : réservé à la fédération';
  end if;
  if new.statut is distinct from old.statut then
    if v_role = 'association' and not (old.statut in ('en_attente','rejete') and new.statut in ('transmis_federation','supprime')) then
      raise exception 'Une association peut seulement transmettre ou retirer un dossier non certifié';
    end if;
    if v_role = 'reseau' and new.statut not in ('en_attente','transmis_federation','rejete') then
      raise exception 'Seule la fédération certifie ou suspend un praticien';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_praticiens_avant_update on public.praticiens;
create trigger trg_praticiens_avant_update before update on public.praticiens
  for each row execute function public.praticiens_avant_update();

create policy praticiens_lecture on public.praticiens
  for select to authenticated using (public.app_in_scope(association_id, reseau_id));
create policy praticiens_insert on public.praticiens
  for insert to authenticated
  with check (public.app_role() in ('admin_federation','reseau','association')
              and public.app_in_scope(association_id, reseau_id));
create policy praticiens_update on public.praticiens
  for update to authenticated
  using (public.app_in_scope(association_id, reseau_id))
  with check (public.app_in_scope(association_id, reseau_id));
create policy praticiens_delete on public.praticiens
  for delete to authenticated using (public.app_is_admin());

-- Numéros d'adhérent uniques (ignoré si des doublons existent déjà)
do $$
begin
  create unique index if not exists praticiens_numero_unique
    on public.praticiens (numero_adherent) where numero_adherent is not null;
exception when unique_violation then
  raise notice 'Doublons de numero_adherent : index unique non créé, à nettoyer.';
end $$;

-- ---------------------------------------------------------------------
-- 6. Documents officiels : fédération uniquement
-- ---------------------------------------------------------------------
create policy attestations_admin on public.attestations_config
  for all to authenticated using (public.app_is_admin()) with check (public.app_is_admin());
create policy lettres_admin on public.lettres_administratives
  for all to authenticated using (public.app_is_admin()) with check (public.app_is_admin());

-- ---------------------------------------------------------------------
-- 7. Accès public minimal : annuaire, vérification de carte, chiffres
-- ---------------------------------------------------------------------
create or replace view public.annuaire_public as
  select p.id, p.nom, p.prenom, p.region, p.specialite, p.profession,
         p.numero_adherent, p.telephone, p.created_at
  from public.praticiens p
  where p.statut = 'certifie';

revoke all on public.annuaire_public from anon, authenticated;
grant select on public.annuaire_public to anon, authenticated;

create or replace function public.verifier_carte(p_numero text)
returns table (nom text, prenom text, region text, specialite text,
               statut text, numero_adherent text, association text)
language sql stable security definer set search_path = public as $$
  select p.nom::text, p.prenom::text, p.region::text, p.specialite::text,
         case when p.statut = 'certifie' then 'valide'
              when p.statut = 'suspendu' then 'suspendu'
              else 'non_certifie' end,
         p.numero_adherent::text, o.nom::text
  from public.praticiens p
  left join public.organisations o on o.id = p.association_id
  where upper(p.numero_adherent) = upper(trim(p_numero))
    and p.statut <> 'supprime'
  limit 1
$$;



-- ---------------------------------------------------------------------
-- 8. Messages du formulaire de contact
-- ---------------------------------------------------------------------
create table if not exists public.messages_contact (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(nom) between 2 and 120),
  email text not null check (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telephone text check (telephone is null or char_length(telephone) <= 30),
  sujet text check (sujet is null or char_length(sujet) <= 150),
  message text not null check (char_length(message) between 10 and 5000),
  statut text not null default 'nouveau' check (statut in ('nouveau','traite','archive')),
  created_at timestamptz not null default now()
);
alter table public.messages_contact enable row level security;
drop policy if exists messages_depot on public.messages_contact;
drop policy if exists messages_admin on public.messages_contact;
create policy messages_depot on public.messages_contact
  for insert to anon, authenticated with check (statut = 'nouveau');
create policy messages_admin on public.messages_contact
  for all to authenticated using (public.app_is_admin()) with check (public.app_is_admin());

-- ---------------------------------------------------------------------
-- 9. Cotisations et services payants
-- ---------------------------------------------------------------------
create table if not exists public.tarifs (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  libelle text not null,
  montant integer not null check (montant >= 0),
  periodicite text not null default 'unique' check (periodicite in ('unique','annuel')),
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.tarifs (code, libelle, montant, periodicite) values
  ('adhesion',    'Droit d''adhésion',          5000, 'unique'),
  ('cotisation',  'Cotisation annuelle',        10000, 'annuel'),
  ('carte',       'Carte de membre',             2500, 'unique'),
  ('attestation', 'Attestation officielle',      2000, 'unique')
on conflict (code) do nothing;

create sequence if not exists public.recu_numero_seq;

create table if not exists public.paiements (
  id uuid primary key default gen_random_uuid(),
  praticien_id uuid not null references public.praticiens(id) on delete restrict,
  tarif_code text references public.tarifs(code),
  libelle text not null,
  annee integer check (annee between 2000 and 2100),
  montant integer not null check (montant > 0),
  mode text not null check (mode in ('especes','orange_money','moov_money','virement','autre')),
  reference text check (reference is null or char_length(reference) <= 80),
  statut text not null default 'paye' check (statut in ('paye','annule')),
  recu_numero text unique,
  association_id uuid,
  reseau_id uuid,
  encaisse_par uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists paiements_praticien_idx on public.paiements (praticien_id);

create or replace function public.paiements_avant_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  select p.association_id, p.reseau_id into new.association_id, new.reseau_id
  from public.praticiens p where p.id = new.praticien_id;
  new.statut := 'paye';
  new.encaisse_par := coalesce(auth.uid(), new.encaisse_par);
  new.recu_numero := 'REC-' || to_char(now(), 'YYYY') || '-'
    || lpad(nextval('public.recu_numero_seq')::text, 6, '0');
  return new;
end $$;

drop trigger if exists trg_paiements_avant_insert on public.paiements;
create trigger trg_paiements_avant_insert before insert on public.paiements
  for each row execute function public.paiements_avant_insert();

alter table public.tarifs    enable row level security;
alter table public.paiements enable row level security;
drop policy if exists tarifs_lecture on public.tarifs;
drop policy if exists tarifs_admin on public.tarifs;
drop policy if exists paiements_lecture on public.paiements;
drop policy if exists paiements_insert on public.paiements;
drop policy if exists paiements_admin on public.paiements;
create policy tarifs_lecture on public.tarifs for select to authenticated using (true);
create policy tarifs_admin on public.tarifs
  for all to authenticated using (public.app_is_admin()) with check (public.app_is_admin());
create policy paiements_lecture on public.paiements
  for select to authenticated using (public.app_in_scope(association_id, reseau_id));
create policy paiements_insert on public.paiements
  for insert to authenticated
  with check (public.app_role() in ('admin_federation','reseau','association')
              and public.app_in_scope(association_id, reseau_id));
-- Pas de suppression : une erreur se corrige par annulation (admin)
create policy paiements_admin on public.paiements
  for update to authenticated using (public.app_is_admin()) with check (public.app_is_admin());

-- ---------------------------------------------------------------------
-- 10. Boutique : produits labellisés par la fédération
-- ---------------------------------------------------------------------
create table if not exists public.produits (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(nom) between 2 and 120),
  description text check (description is null or char_length(description) <= 2000),
  categorie text,
  prix integer not null check (prix >= 0),
  unite text,
  stock integer check (stock is null or stock >= 0),
  image_path text,
  praticien_id uuid references public.praticiens(id) on delete set null,
  association_id uuid,
  reseau_id uuid,
  statut text not null default 'brouillon'
    check (statut in ('brouillon','soumis','publie','refuse','archive')),
  motif_refus text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.produits_avant_ecriture() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_role text := public.app_role();
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    if v_role = 'association' then
      new.association_id := public.app_org();
      new.reseau_id := public.app_parent_org(new.association_id);
    elsif v_role = 'reseau' then
      new.reseau_id := public.app_org();
    end if;
  end if;
  if v_role in ('association','reseau') and new.statut not in ('brouillon','soumis','archive') then
    raise exception 'La publication d''un produit est validée par la fédération';
  end if;
  return new;
end $$;

drop trigger if exists trg_produits_avant_ecriture on public.produits;
create trigger trg_produits_avant_ecriture before insert or update on public.produits
  for each row execute function public.produits_avant_ecriture();

create sequence if not exists public.commande_numero_seq;

create table if not exists public.commandes (
  id uuid primary key default gen_random_uuid(),
  numero text unique not null,
  client_nom text not null check (char_length(client_nom) between 2 and 120),
  client_telephone text not null check (char_length(client_telephone) between 6 and 30),
  client_ville text check (client_ville is null or char_length(client_ville) <= 80),
  note text check (note is null or char_length(note) <= 1000),
  total integer not null default 0,
  statut text not null default 'nouvelle'
    check (statut in ('nouvelle','confirmee','livree','annulee')),
  created_at timestamptz not null default now()
);

create table if not exists public.commande_lignes (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references public.commandes(id) on delete cascade,
  produit_id uuid references public.produits(id) on delete set null,
  nom_produit text not null,
  prix_unitaire integer not null,
  quantite integer not null check (quantite between 1 and 100)
);

alter table public.produits        enable row level security;
alter table public.commandes       enable row level security;
alter table public.commande_lignes enable row level security;
drop policy if exists produits_lecture on public.produits;
drop policy if exists produits_insert on public.produits;
drop policy if exists produits_update on public.produits;
drop policy if exists produits_delete on public.produits;
drop policy if exists commandes_admin on public.commandes;
drop policy if exists commande_lignes_admin on public.commande_lignes;
create policy produits_lecture on public.produits
  for select to authenticated using (public.app_in_scope(association_id, reseau_id) or public.app_is_admin());
create policy produits_insert on public.produits
  for insert to authenticated with check (public.app_role() in ('admin_federation','reseau','association'));
create policy produits_update on public.produits
  for update to authenticated
  using (public.app_is_admin() or public.app_in_scope(association_id, reseau_id))
  with check (public.app_is_admin() or public.app_in_scope(association_id, reseau_id));
create policy produits_delete on public.produits
  for delete to authenticated using (public.app_is_admin());
create policy commandes_admin on public.commandes
  for all to authenticated using (public.app_is_admin()) with check (public.app_is_admin());
create policy commande_lignes_admin on public.commande_lignes
  for all to authenticated using (public.app_is_admin()) with check (public.app_is_admin());

-- Catalogue public : seulement les produits publiés
create or replace view public.boutique_public as
  select pr.id, pr.nom, pr.description, pr.categorie, pr.prix, pr.unite,
         pr.image_path, (pr.stock is null or pr.stock > 0) as disponible,
         pa.region, o.nom as association
  from public.produits pr
  left join public.praticiens pa on pa.id = pr.praticien_id
  left join public.organisations o on o.id = pr.association_id
  where pr.statut = 'publie';

revoke all on public.boutique_public from anon, authenticated;
grant select on public.boutique_public to anon, authenticated;

-- Commande publique : les prix sont recalculés côté serveur
create or replace function public.passer_commande(
  p_nom text, p_telephone text, p_ville text, p_note text, p_lignes jsonb
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_commande uuid;
  v_numero text;
  v_total integer := 0;
  l jsonb;
  v_prod record;
  v_qte integer;
begin
  if p_lignes is null or jsonb_typeof(p_lignes) <> 'array'
     or jsonb_array_length(p_lignes) = 0 or jsonb_array_length(p_lignes) > 30 then
    raise exception 'Panier invalide';
  end if;

  v_numero := 'CMD-' || to_char(now(), 'YYYY') || '-'
    || lpad(nextval('public.commande_numero_seq')::text, 5, '0');

  insert into public.commandes (numero, client_nom, client_telephone, client_ville, note)
  values (v_numero, trim(p_nom), trim(p_telephone), nullif(trim(p_ville), ''), nullif(trim(p_note), ''))
  returning id into v_commande;

  for l in select * from jsonb_array_elements(p_lignes) loop
    v_qte := (l ->> 'quantite')::integer;
    if v_qte is null or v_qte < 1 or v_qte > 100 then
      raise exception 'Quantité invalide';
    end if;
    select id, nom, prix into v_prod from public.produits
      where id = (l ->> 'produit_id')::uuid and statut = 'publie'
        and (stock is null or stock >= v_qte);
    if not found then
      raise exception 'Produit indisponible';
    end if;
    insert into public.commande_lignes (commande_id, produit_id, nom_produit, prix_unitaire, quantite)
    values (v_commande, v_prod.id, v_prod.nom, v_prod.prix, v_qte);
    v_total := v_total + v_prod.prix * v_qte;
  end loop;

  update public.commandes set total = v_total where id = v_commande;
  return v_numero;
end $$;

create or replace function public.stats_publiques() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  return json_build_object(
    'praticiens',   (select count(*) from public.praticiens where statut = 'certifie'),
    'regions',      (select count(distinct region) from public.praticiens where statut = 'certifie'),
    'reseaux',      (select count(*) from public.organisations where type = 'reseau' and statut = 'actif'),
    'associations', (select count(*) from public.organisations where type = 'association' and statut = 'actif'),
    'produits',     (select count(*) from public.produits where statut = 'publie')
  );
end $$;

revoke all on function public.passer_commande(text, text, text, text, jsonb) from public;
grant execute on function public.passer_commande(text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.verifier_carte(text) to anon, authenticated;
grant execute on function public.stats_publiques() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 11. Stockage : pièces d'identité privées, images boutique publiques
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('documents-praticiens', 'documents-praticiens', false),
  ('documents-asso',       'documents-asso',       false),
  ('documents-reseau',     'documents-reseau',     false)
on conflict (id) do update set public = false;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('boutique', 'boutique', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true;

do $$
declare r record;
begin
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (
        coalesce(qual, '') || coalesce(with_check, '') ~ '(documents-praticiens|documents-asso|documents-reseau|boutique)'
        or coalesce(qual, '') || coalesce(with_check, '') !~ 'bucket_id'
      )
  loop
    execute format('drop policy if exists %I on storage.objects', r.policyname);
  end loop;
end $$;

create policy fnsfths_docs_lecture on storage.objects for select to authenticated
  using (bucket_id in ('documents-praticiens','documents-asso','documents-reseau')
         and public.app_role() in ('admin_federation','reseau','association'));
create policy fnsfths_docs_depot on storage.objects for insert to authenticated
  with check (bucket_id in ('documents-praticiens','documents-asso','documents-reseau','boutique')
              and public.app_role() in ('admin_federation','reseau','association'));
create policy fnsfths_docs_admin on storage.objects for all to authenticated
  using (bucket_id in ('documents-praticiens','documents-asso','documents-reseau','boutique')
         and public.app_is_admin())
  with check (bucket_id in ('documents-praticiens','documents-asso','documents-reseau','boutique')
              and public.app_is_admin());
create policy fnsfths_boutique_lecture on storage.objects for select to anon, authenticated
  using (bucket_id = 'boutique');

commit;

-- =====================================================================
-- Vérification après exécution (facultatif) :
--   select tablename, policyname, cmd from pg_policies where schemaname = 'public' order by 1;
-- Triggers d'inscription existants sur auth.users (à examiner) :
--   select t.tgname, p.proname from pg_trigger t join pg_proc p on p.oid = t.tgfoid
--   where t.tgrelid = 'auth.users'::regclass and not t.tgisinternal;
-- =====================================================================
