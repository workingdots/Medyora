import { Field, SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass, textareaClass } from "@/components/forms/field-styles"
import { PUBLICATION_STATUS_LABEL, type Doctor } from '@/lib/types'

export function DoctorFormFields({ doctor }: { doctor?: Partial<Doctor> }) {
  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="full_name" required>
          <input id="full_name" name="full_name" required defaultValue={doctor?.full_name ?? ''} className={inputClass} />
        </Field>
        <Field label="Profile slug" htmlFor="slug" hint="Used in the public profile URL, e.g. /doctors/dr-name">
          <input id="slug" name="slug" defaultValue={doctor?.slug ?? ''} className={inputClass} />
        </Field>
        <Field label="Directory code" htmlFor="doctor_code" hint="Official hospital doctor code, if available">
          <input id="doctor_code" name="doctor_code" defaultValue={doctor?.doctor_code ?? ''} className={inputClass} />
        </Field>
        <Field label="Designation" htmlFor="designation">
          <input id="designation" name="designation" defaultValue={doctor?.designation ?? ''} className={inputClass} />
        </Field>
        <Field label="Department" htmlFor="department">
          <input id="department" name="department" defaultValue={doctor?.department ?? ''} className={inputClass} />
        </Field>
        <Field label="Subspecialty / focus" htmlFor="subspecialty">
          <input id="subspecialty" name="subspecialty" defaultValue={doctor?.subspecialty ?? ''} className={inputClass} />
        </Field>
        <Field label="Qualifications" htmlFor="qualifications" className="sm:col-span-2">
          <input id="qualifications" name="qualifications" defaultValue={doctor?.qualifications ?? ''} className={inputClass} />
        </Field>
      </div>

      <div className="grid gap-5 border-t border-border pt-8 sm:grid-cols-2">
        <Field label="Years of experience" htmlFor="experience_years" hint="Leave blank until verified. Displays as “Awaiting verification”.">
          <input
            id="experience_years"
            name="experience_years"
            type="number"
            min={0}
            max={70}
            defaultValue={doctor?.experience_years ?? ''}
            className={inputClass}
          />
        </Field>
        <Field label="Experience verification source" htmlFor="experience_verification_source" hint="How the experience was verified (e.g. hospital HR confirmation, official profile).">
          <input
            id="experience_verification_source"
            name="experience_verification_source"
            defaultValue={doctor?.experience_verification_source ?? ''}
            className={inputClass}
          />
        </Field>
        <Field label="Languages spoken" htmlFor="languages" hint="Comma separated. Leave blank until verified." className="sm:col-span-2">
          <input
            id="languages"
            name="languages"
            defaultValue={(doctor?.languages ?? []).join(', ')}
            className={inputClass}
          />
        </Field>
        <Field label="Areas of expertise" htmlFor="areas_of_expertise" hint="One per line. Leave blank until verified." className="sm:col-span-2">
          <textarea
            id="areas_of_expertise"
            name="areas_of_expertise"
            defaultValue={(doctor?.areas_of_expertise ?? []).join('\n')}
            className={textareaClass}
          />
        </Field>
        <Field label="Professional biography" htmlFor="biography" hint="Only verified, factual content. If left blank, the public profile shows a factual summary from the fields above." className="sm:col-span-2">
          <textarea id="biography" name="biography" defaultValue={doctor?.biography ?? ''} className={`${textareaClass} min-h-[140px]`} />
        </Field>
      </div>

      <div className="grid gap-5 border-t border-border pt-8 sm:grid-cols-2">
        <Field label="Photograph URL" htmlFor="photo_url" hint="Use only authorised photographs supplied by the doctor or hospital.">
          <input id="photo_url" name="photo_url" type="url" defaultValue={doctor?.photo_url ?? ''} className={inputClass} />
        </Field>
        <Field label="Hospital affiliation" htmlFor="hospital_affiliation">
          <input
            id="hospital_affiliation"
            name="hospital_affiliation"
            defaultValue={doctor?.hospital_affiliation ?? 'KMC Hospital, Mangalore'}
            className={inputClass}
          />
        </Field>
        <Field label="Official source URL" htmlFor="source_url">
          <input id="source_url" name="source_url" type="url" defaultValue={doctor?.source_url ?? ''} className={inputClass} />
        </Field>
        <Field label="Last verified date" htmlFor="last_verified_at">
          <input
            id="last_verified_at"
            name="last_verified_at"
            type="date"
            defaultValue={doctor?.last_verified_at ? doctor.last_verified_at.slice(0, 10) : ''}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid gap-5 border-t border-border pt-8 sm:grid-cols-2">
        <Field label="Publication status" htmlFor="publication_status" hint="Only published doctors appear in the public directory.">
          <SelectShell>
            <select
              id="publication_status"
              name="publication_status"
              defaultValue={doctor?.publication_status ?? 'draft'}
              className={selectClass}
            >
              {Object.entries(PUBLICATION_STATUS_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </SelectShell>
        </Field>
        <div className="space-y-3">
          <p className="field-label">Consultation eligibility</p>
          <label className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
            <input
              type="checkbox"
              name="appointment_eligible"
              defaultChecked={doctor?.appointment_eligible ?? false}
              className="mt-1 accent-[#c7a46a]"
            />
            <span>
              Appointment requests accepted
              <span className="block text-xs text-muted-foreground">Enable only after MEDYORA and the hospital verify eligibility.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
            <input
              type="checkbox"
              name="video_consultation_eligible"
              defaultChecked={doctor?.video_consultation_eligible ?? false}
              className="mt-1 accent-[#c7a46a]"
            />
            <span>
              Video consultation requests accepted
              <span className="block text-xs text-muted-foreground">Enable only after the doctor and hospital approve telemedicine.</span>
            </span>
          </label>
        </div>
      </div>
    </div>
  )
}
