-- MEDYORA initial schema
-- Public catalogue tables are readable by anonymous visitors through RLS;
-- patient request tables and admin tables are service-role only.

begin;

-- ---------- Public catalogue tables ----------
create table if not exists public.specialties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('medical_surgical','super_specialty','ancillary')),
  tagline text,
  description text not null default '',
  conditions text[] not null default '{}',
  services text[] not null default '{}',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  doctor_code text unique,
  slug text not null unique,
  full_name text not null,
  photo_url text,
  department text,
  subspecialty text,
  designation text,
  qualifications text,
  experience_years integer check (experience_years is null or (experience_years >= 0 and experience_years <= 70)),
  experience_verification_source text,
  biography text,
  areas_of_expertise text[] not null default '{}',
  languages text[] not null default '{}',
  hospital_affiliation text not null default 'KMC Hospital, Mangalore',
  appointment_eligible boolean not null default true,
  video_consultation_eligible boolean not null default false,
  publication_status text not null default 'draft' check (publication_status in ('draft','pending_verification','published','deactivated')),
  source_url text,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctor_specialties (
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  specialty_id uuid not null references public.specialties(id) on delete cascade,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (doctor_id, specialty_id)
);

create index if not exists doctor_specialties_specialty_idx on public.doctor_specialties(specialty_id);
create index if not exists doctors_publication_status_idx on public.doctors(publication_status);

create table if not exists public.doctor_availability (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  consultation_mode text not null default 'in_person' check (consultation_mode in ('in_person','video','both')),
  confirmed_by_hospital boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.service_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tier integer not null default 1,
  tagline text,
  description text,
  features text[] not null default '{}',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_addons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  category text not null default 'general',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.hospital_partners (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text,
  summary text,
  description text,
  address text,
  city text,
  state text,
  country text,
  website_url text,
  official_doctors_url text,
  departments text[] not null default '{}',
  facilities text[] not null default '{}',
  partnership_status text not null default 'initial_collaboration',
  partnership_verified boolean not null default false,
  is_active boolean not null default true,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'coordinator' check (role in ('admin','coordinator','editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- ---------- Private request tables ----------
create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  country text not null,
  email text not null,
  whatsapp text not null,
  age integer,
  gender text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists patients_email_lower_idx on public.patients (lower(email));

create table if not exists public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  patient_id uuid not null references public.patients(id) on delete cascade,
  specialty_id uuid references public.specialties(id),
  doctor_id uuid references public.doctors(id),
  preferred_date date,
  preferred_time text,
  consultation_type text not null check (consultation_type in ('in_person','video')),
  medical_enquiry text,
  consent_privacy boolean not null default false,
  status text not null default 'new_enquiry' check (status in ('new_enquiry','under_review','awaiting_hospital_confirmation','confirmed','rescheduled','completed','cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.video_consultation_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  patient_id uuid not null references public.patients(id) on delete cascade,
  specialty_id uuid references public.specialties(id),
  doctor_id uuid references public.doctors(id),
  consultation_phase text not null check (consultation_phase in ('pre_treatment','post_treatment')),
  preferred_date date,
  preferred_time text,
  time_zone text,
  medical_notes text,
  consent_privacy boolean not null default false,
  status text not null default 'new_request' check (status in ('new_request','under_review','awaiting_hospital_confirmation','scheduled','completed','cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.patient_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  patient_id uuid not null references public.patients(id) on delete cascade,
  specialty_id uuid references public.specialties(id),
  doctor_id uuid references public.doctors(id),
  treatment_enquiry text not null,
  travel_assistance text[] not null default '{}',
  preferred_contact_method text not null check (preferred_contact_method in ('whatsapp','email','phone')),
  status text not null default 'new' check (status in ('new','in_review','responded','closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quotation_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  patient_id uuid not null references public.patients(id) on delete cascade,
  package_id uuid references public.service_packages(id),
  selected_services text[] not null default '{}',
  notes text,
  status text not null default 'new' check (status in ('new','in_review','quoted','closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists appointment_requests_created_idx on public.appointment_requests(created_at desc);
create index if not exists video_consultation_requests_created_idx on public.video_consultation_requests(created_at desc);
create index if not exists patient_enquiries_created_idx on public.patient_enquiries(created_at desc);
create index if not exists quotation_requests_created_idx on public.quotation_requests(created_at desc);

-- ---------- Row Level Security ----------
alter table public.specialties enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_specialties enable row level security;
alter table public.doctor_availability enable row level security;
alter table public.service_packages enable row level security;
alter table public.service_addons enable row level security;
alter table public.hospital_partners enable row level security;
alter table public.admin_users enable row level security;
alter table public.site_content enable row level security;
alter table public.patients enable row level security;
alter table public.appointment_requests enable row level security;
alter table public.video_consultation_requests enable row level security;
alter table public.patient_enquiries enable row level security;
alter table public.quotation_requests enable row level security;

-- ---------- Public read policies (anon/authenticated) ----------
drop policy if exists "specialties_public_read" on public.specialties;
create policy "specialties_public_read" on public.specialties
  for select to anon, authenticated using (is_active = true);

drop policy if exists "doctors_public_read" on public.doctors;
create policy "doctors_public_read" on public.doctors
  for select to anon, authenticated using (publication_status = 'published');

drop policy if exists "doctor_specialties_public_read" on public.doctor_specialties;
create policy "doctor_specialties_public_read" on public.doctor_specialties
  for select to anon, authenticated
  using (exists (
    select 1 from public.doctors d
    where d.id = doctor_specialties.doctor_id and d.publication_status = 'published'
  ));

drop policy if exists "service_packages_public_read" on public.service_packages;
create policy "service_packages_public_read" on public.service_packages
  for select to anon, authenticated using (is_active = true);

drop policy if exists "service_addons_public_read" on public.service_addons;
create policy "service_addons_public_read" on public.service_addons
  for select to anon, authenticated using (is_active = true);

drop policy if exists "hospital_partners_public_read" on public.hospital_partners;
create policy "hospital_partners_public_read" on public.hospital_partners
  for select to anon, authenticated using (is_active = true);

drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read" on public.site_content
  for select to anon, authenticated using (true);

-- ---------- Grants ----------
grant select on public.specialties, public.doctors, public.doctor_specialties,
  public.service_packages, public.service_addons, public.hospital_partners, public.site_content
  to anon, authenticated;

grant all on public.specialties, public.doctors, public.doctor_specialties, public.doctor_availability,
  public.service_packages, public.service_addons, public.hospital_partners, public.admin_users,
  public.site_content, public.patients, public.appointment_requests,
  public.video_consultation_requests, public.patient_enquiries, public.quotation_requests
  to service_role;

revoke all on public.admin_users, public.doctor_availability, public.patients,
  public.appointment_requests, public.video_consultation_requests, public.patient_enquiries,
  public.quotation_requests from anon, authenticated;

commit;
