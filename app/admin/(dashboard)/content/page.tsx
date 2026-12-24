import { updateSiteContentAction } from '@/app/admin/actions'
import { AdminNotice, AdminPageHeader, Panel } from '@/components/admin/ui'
import { Field } from "@/components/forms/form-controls"
import { inputClass, textareaClass } from "@/components/forms/field-styles"
import { getSiteContent } from '@/lib/queries'

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const [params, content] = await Promise.all([searchParams, getSiteContent()])

  return (
    <>
      <AdminPageHeader
        title="Website content"
        description="Edit the headline, contact channels and disclaimers shown across the public website. Changes go live immediately."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <form action={updateSiteContentAction}>
        <input type="hidden" name="section" value="hero" />
        <Panel title="Homepage hero" description="Shown at the top of the homepage.">
          <div className="grid gap-5">
            <Field label="Eyebrow line" htmlFor="hero-eyebrow">
              <input id="hero-eyebrow" name="hero.eyebrow" defaultValue={content.hero.eyebrow} className={inputClass} />
            </Field>
            <Field label="Headline" htmlFor="hero-headline" hint="The text after the first comma is styled in gold italics.">
              <input id="hero-headline" name="hero.headline" defaultValue={content.hero.headline} className={inputClass} />
            </Field>
            <Field label="Subheadline" htmlFor="hero-subheadline">
              <textarea id="hero-subheadline" name="hero.subheadline" defaultValue={content.hero.subheadline} className={textareaClass} />
            </Field>
          </div>
          <div className="mt-6 flex justify-end border-t border-border pt-5">
            <button type="submit" className="inline-flex h-10 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
              Save hero
            </button>
          </div>
        </Panel>
      </form>

      <form action={updateSiteContentAction}>
        <input type="hidden" name="section" value="contact" />
        <Panel
          title="Contact channels"
          description="Leave a channel blank to hide it. A configured WhatsApp number activates the WhatsApp buttons across the site."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="WhatsApp number" htmlFor="contact-whatsapp" hint="International format, e.g. +91 98XXX XXXXX">
              <input id="contact-whatsapp" name="contact.whatsapp" defaultValue={content.contact.whatsapp} className={inputClass} />
            </Field>
            <Field label="Phone number" htmlFor="contact-phone">
              <input id="contact-phone" name="contact.phone" defaultValue={content.contact.phone} className={inputClass} />
            </Field>
            <Field label="Email address" htmlFor="contact-email">
              <input id="contact-email" name="contact.email" type="email" defaultValue={content.contact.email} className={inputClass} />
            </Field>
            <Field label="Address line" htmlFor="contact-address">
              <input id="contact-address" name="contact.address" defaultValue={content.contact.address} className={inputClass} />
            </Field>
            <Field label="Working hours note" htmlFor="contact-hours" className="sm:col-span-2">
              <input id="contact-hours" name="contact.hours" defaultValue={content.contact.hours} className={inputClass} />
            </Field>
          </div>
          <div className="mt-6 flex justify-end border-t border-border pt-5">
            <button type="submit" className="inline-flex h-10 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
              Save contact channels
            </button>
          </div>
        </Panel>
      </form>

      <form action={updateSiteContentAction}>
        <input type="hidden" name="section" value="video_consultation" />
        <Panel title="Video consultation page" description="Headline and supporting line on the video consultation page.">
          <div className="grid gap-5">
            <Field label="Headline" htmlFor="vc-headline">
              <input id="vc-headline" name="video_consultation.headline" defaultValue={content.video_consultation.headline} className={inputClass} />
            </Field>
            <Field label="Supporting headline" htmlFor="vc-subheadline">
              <input id="vc-subheadline" name="video_consultation.subheadline" defaultValue={content.video_consultation.subheadline} className={inputClass} />
            </Field>
          </div>
          <div className="mt-6 flex justify-end border-t border-border pt-5">
            <button type="submit" className="inline-flex h-10 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
              Save video page copy
            </button>
          </div>
        </Panel>
      </form>

      <form action={updateSiteContentAction}>
        <input type="hidden" name="section" value="disclaimers" />
        <Panel title="Disclaimers" description="Shown on directory, packages and video consultation pages.">
          <div className="grid gap-5">
            <Field label="Treatment cost disclaimer" htmlFor="disc-cost">
              <textarea id="disc-cost" name="disclaimers.treatment_cost" defaultValue={content.disclaimers.treatment_cost} className={textareaClass} />
            </Field>
            <Field label="Verification disclaimer" htmlFor="disc-verification">
              <textarea id="disc-verification" name="disclaimers.verification" defaultValue={content.disclaimers.verification} className={textareaClass} />
            </Field>
            <Field label="Telemedicine disclaimer" htmlFor="disc-telemedicine">
              <textarea id="disc-telemedicine" name="disclaimers.telemedicine" defaultValue={content.disclaimers.telemedicine} className={textareaClass} />
            </Field>
          </div>
          <div className="mt-6 flex justify-end border-t border-border pt-5">
            <button type="submit" className="inline-flex h-10 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
              Save disclaimers
            </button>
          </div>
        </Panel>
      </form>
    </>
  )
}
