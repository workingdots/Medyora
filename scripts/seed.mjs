import { readFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) {
  throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })

const readJson = async (name) =>
  JSON.parse(await readFile(new URL(`./data/${name}`, import.meta.url), 'utf8'))

async function upsert(table, rows, onConflict) {
  if (!rows.length) return []
  const { data, error } = await supabase.from(table).upsert(rows, { onConflict }).select('id, slug')
  if (error) throw new Error(`${table}: ${error.message}`)
  return data
}

async function seedSpecialties() {
  const rows = (await readJson('specialties.json')).map((s) => ({ ...s, is_active: true }))
  await upsert('specialties', rows, 'slug')
  console.log(`specialties: ${rows.length}`)
}

async function seedCatalog() {
  const { packages, addons } = await readJson('packages.json')
  await upsert('service_packages', packages.map((p) => ({ ...p, is_active: true })), 'slug')
  await upsert('service_addons', addons.map((a) => ({ ...a, is_active: true })), 'slug')
  console.log(`packages: ${packages.length}, addons: ${addons.length}`)
}

async function seedHospitalAndContent() {
  const { content, hospital } = await readJson('site-content.json')
  const { error: hospitalError } = await supabase
    .from('hospital_partners')
    .upsert({ ...hospital, last_verified_at: new Date('2026-12-23T00:00:00Z').toISOString() }, { onConflict: 'slug' })
  if (hospitalError) throw new Error(`hospital_partners: ${hospitalError.message}`)

  const rows = Object.entries(content).map(([key, value]) => ({ key, value }))
  const { error } = await supabase.from('site_content').upsert(rows, { onConflict: 'key' })
  if (error) throw new Error(`site_content: ${error.message}`)
  console.log(`hospital partner: 1, site content keys: ${rows.length}`)
}

async function seedDoctors() {
  const doctors = await readJson('kmc-doctors.json')
  const verifiedAt = new Date('2026-12-23T00:00:00Z').toISOString()

  const { data: specialtyRows, error: specialtyError } = await supabase
    .from('specialties')
    .select('id, slug')
  if (specialtyError) throw new Error(specialtyError.message)
  const specialtyId = new Map(specialtyRows.map((s) => [s.slug, s.id]))

  const rows = doctors.map((d) => ({
    doctor_code: d.doctor_code,
    slug: d.slug,
    full_name: d.full_name,
    photo_url: d.photo_url,
    department: d.department,
    designation: d.designation,
    subspecialty: d.subspecialty,
    qualifications: d.qualifications,
    hospital_affiliation: 'KMC Hospital, Mangalore',
    publication_status: 'published',
    source_url: d.source_url,
    last_verified_at: verifiedAt,
  }))

  const { data: saved, error } = await supabase
    .from('doctors')
    .upsert(rows, { onConflict: 'doctor_code' })
    .select('id, doctor_code')
  if (error) throw new Error(`doctors: ${error.message}`)
  const doctorId = new Map(saved.map((d) => [d.doctor_code, d.id]))

  const links = []
  for (const d of doctors) {
    const id = doctorId.get(d.doctor_code)
    d.specialty_slugs.forEach((slug, index) => {
      const sid = specialtyId.get(slug)
      if (sid) links.push({ doctor_id: id, specialty_id: sid, is_primary: index === 0 })
      else console.warn(`unknown specialty slug: ${slug}`)
    })
  }

  const ids = saved.map((d) => d.id)
  const { error: deleteError } = await supabase.from('doctor_specialties').delete().in('doctor_id', ids)
  if (deleteError) throw new Error(`doctor_specialties delete: ${deleteError.message}`)
  const { error: linkError } = await supabase.from('doctor_specialties').insert(links)
  if (linkError) throw new Error(`doctor_specialties: ${linkError.message}`)
  console.log(`doctors: ${rows.length}, specialty links: ${links.length}`)
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@medyora.in'
  const password = process.env.ADMIN_PASSWORD || `Medyora-${randomBytes(9).toString('base64url')}`
  let userId = null

  for (let page = 1; !userId && page <= 10; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw new Error(`listUsers: ${error.message}`)
    userId = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id ?? null
    if (data.users.length < 200) break
  }

  if (!userId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'MEDYORA Administrator' },
    })
    if (error) throw new Error(`createUser: ${error.message}`)
    userId = data.user.id
    console.log(`admin account created: ${email}`)
    console.log(`admin password: ${password}`)
  } else {
    console.log(`admin account already exists: ${email}`)
  }

  const { error } = await supabase.from('admin_users').upsert(
    { user_id: userId, email, full_name: 'MEDYORA Administrator', role: 'admin', is_active: true },
    { onConflict: 'user_id' },
  )
  if (error) throw new Error(`admin_users: ${error.message}`)
}

await seedSpecialties()
await seedCatalog()
await seedHospitalAndContent()
await seedDoctors()
await seedAdmin()
console.log('Seed complete')
