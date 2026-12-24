import type { DoctorOption, SpecialtyOption } from '@/components/forms/appointment-form'
import type { DoctorWithSpecialties, Specialty } from '@/lib/types'

export function toSpecialtyOptions(specialties: Specialty[]): SpecialtyOption[] {
  return specialties.map((specialty) => ({
    id: specialty.id,
    slug: specialty.slug,
    name: specialty.name,
  }))
}

export function toDoctorOptions(doctors: DoctorWithSpecialties[]): DoctorOption[] {
  return doctors.map((doctor) => ({
    id: doctor.id,
    slug: doctor.slug,
    full_name: doctor.full_name,
    designation: doctor.designation,
    specialtySlugs: doctor.specialties.map((specialty) => specialty.slug),
  }))
}
