'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import SignatureCanvas from '@/components/SignatureCanvas';
import {
  AGREEMENT_ACKNOWLEDGMENT,
  AGREEMENT_SECTIONS,
  CEMETERY_NAME,
  CONTACT_PHONE,
  CONTACT_TITLE,
  type AgreementBlock,
} from '@/lib/agreementContent';
import { calculatePricing, formatCurrency, hasSelectedService, PRICES } from '@/lib/pricing';
import type {
  AgreementFormData,
  FormErrors,
  RequiredAcknowledgments,
  SelectedServices,
  SubmitResponse,
} from '@/types/agreement';

const INITIAL_SERVICES: SelectedServices = {
  plot: false,
  burialType: 'none',
  burialDay: 'none',
  headstone: false,
};

const INITIAL_FORM: AgreementFormData = {
  fullName: '',
  email: '',
  phone: '',
};

const INITIAL_ACKS: RequiredAcknowledgments = {
  overtimeCharges: false,
  noAddOns: false,
  headstoneRules: false,
};

function SectionCard({ children }: { children: React.ReactNode }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">{children}</section>;
}

function SectionTitle({ number, title }: { number: string; title: string }) {
  return (
    <div className="mb-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Step {number}</p>
      <h2 className="mt-1 text-2xl font-bold text-slate-900">{title}</h2>
    </div>
  );
}

function InputField({
  label,
  required,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; required?: boolean; error?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label} {required ? <span className="text-red-600">*</span> : null}
      </span>
      <input
        {...props}
        className={`w-full rounded-xl border px-4 py-3 text-slate-900 outline-none transition ${
          error ? 'border-red-500 bg-red-50' : 'border-slate-300 focus:border-slate-500'
        }`}
      />
      {error ? <span className="mt-2 block text-sm text-red-600">{error}</span> : null}
    </label>
  );
}

function AgreementBlockRenderer({ block }: { block: AgreementBlock }) {
  switch (block.type) {
    case 'paragraph':
      return <p className="text-sm leading-7 text-slate-700">{block.text}</p>;
    case 'list':
      return (
        <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'table':
      return (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          {block.rows.map((row) => (
            <div key={row.label} className="grid gap-2 border-b border-slate-200 px-4 py-3 last:border-b-0 md:grid-cols-[220px_1fr]">
              <div className="text-sm font-semibold text-slate-900">{row.label}</div>
              <div className="text-sm leading-6 text-slate-700">{row.value}</div>
            </div>
          ))}
        </div>
      );
    case 'warning':
      return <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">{block.text}</div>;
    default:
      return null;
  }
}

function WarningCard({ title, body, tone = 'amber' }: { title: string; body: string; tone?: 'red' | 'amber' }) {
  const toneClasses = tone === 'red'
    ? 'border-red-300 bg-red-50 text-red-900'
    : 'border-amber-300 bg-amber-50 text-amber-900';

  return (
    <div className={`rounded-2xl border p-4 ${toneClasses}`}>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6">{body}</p>
    </div>
  );
}

function SuccessScreen({ referenceId, name }: { referenceId: string; name: string }) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
        <div className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
          Agreement received
        </div>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">Thank you, {name.split(' ')[0]}.</h1>
        <p className="mt-3 text-slate-700">
          Your agreement has been submitted successfully and your reference number is shown below.
        </p>

        <div className="mt-6 rounded-2xl bg-slate-900 px-6 py-5 text-center text-white">
          <div className="text-sm uppercase tracking-[0.2em] text-slate-300">Reference Number</div>
          <div className="mt-2 text-3xl font-bold tracking-wider">{referenceId}</div>
        </div>

        <div className="mt-6 space-y-3 text-sm leading-6 text-slate-700">
          <p>Please save this number for your records.</p>
          <p>Our team will review your agreement and contact you to confirm payment and next steps.</p>
          <p>
            Questions? Please call {CONTACT_TITLE} at <span className="font-semibold">{CONTACT_PHONE}</span> and provide your reference number.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function AgreementPage() {
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [agreed, setAgreed] = useState(false);
  const [acknowledgments, setAcknowledgments] = useState(INITIAL_ACKS);
  const [signature, setSignature] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResponse | null>(null);
  const signSectionRef = useRef<HTMLDivElement | null>(null);

  const pricing = useMemo(() => calculatePricing(services), [services]);
  const hasService = hasSelectedService(services);

  const updateField = useCallback(
    (field: keyof AgreementFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    [],
  );

  const toggleAck = (field: keyof RequiredAcknowledgments) => {
    setAcknowledgments((prev) => ({ ...prev, [field]: !prev[field] }));
    setErrors((prev) => ({ ...prev, acknowledgments: undefined }));
  };

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!formData.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!formData.email.trim()) nextErrors.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) nextErrors.email = 'Please enter a valid email address.';
    if (!formData.phone.trim()) nextErrors.phone = 'Phone number is required.';
    if (!hasService) nextErrors.services = 'Please select at least one service.';
    if (!agreed) nextErrors.agreed = 'Please confirm that you agree to the full terms.';
    if (!acknowledgments.overtimeCharges || !acknowledgments.noAddOns || !acknowledgments.headstoneRules) {
      nextErrors.acknowledgments = 'Please confirm all three required acknowledgments below.';
    }
    if (!signature) nextErrors.signature = 'Please provide your signature.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      signSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const response = await fetch('/api/agreement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formData,
          services,
          pricing,
          signatureData: signature,
          agreedToTerms: true,
          acknowledgments,
        }),
      });

      const data = (await response.json()) as SubmitResponse;
      setSubmitResult(data);
    } catch {
      setSubmitResult({
        success: false,
        message: 'Something went wrong while sending your agreement. Please try again or contact us directly.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitResult?.success && submitResult.referenceId) {
    return <SuccessScreen referenceId={submitResult.referenceId} name={formData.fullName} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-3xl bg-slate-900 px-6 py-8 text-white shadow-sm md:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">{CEMETERY_NAME}</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Purchase, Burial, and Headstone Agreement</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-200">
            Please review the information below carefully. This page explains pricing, important restrictions, and the steps required to move forward.
          </p>
        </header>

        <SectionCard>
          <SectionTitle number="1" title="Choose your services" />
          {errors.services ? <p className="mb-4 text-sm font-medium text-red-600">{errors.services}</p> : null}

          <div className="grid gap-4 md:grid-cols-3">
            <label className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={services.plot}
                  onChange={(e) => setServices((prev) => ({ ...prev, plot: e.target.checked }))}
                  className="mt-1 h-4 w-4"
                />
                <div>
                  <div className="font-semibold text-slate-900">Grave plot</div>
                  <div className="mt-1 text-sm text-slate-600">{formatCurrency(PRICES.PLOT)}</div>
                  <div className="mt-2 text-sm leading-6 text-slate-600">
                    Includes burial rights and the perpetual care contribution.
                  </div>
                </div>
              </div>
            </label>

            <div className="rounded-2xl border border-slate-200 p-4 md:col-span-2">
              <div className="font-semibold text-slate-900">Burial service</div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {[
                  { value: 'none', label: 'No burial service', price: null },
                  { value: 'single', label: 'Single depth', price: PRICES.BURIAL_SINGLE },
                  { value: 'double', label: 'Double depth', price: PRICES.BURIAL_DOUBLE },
                ].map((option) => (
                  <label key={option.value} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="burialType"
                        checked={services.burialType === option.value}
                        onChange={() =>
                          setServices((prev) => ({
                            ...prev,
                            burialType: option.value as SelectedServices['burialType'],
                            burialDay: option.value === 'none' ? 'none' : prev.burialDay === 'none' ? 'weekday' : prev.burialDay,
                          }))
                        }
                        className="mt-1 h-4 w-4"
                      />
                      <div>
                        <div className="font-medium text-slate-900">{option.label}</div>
                        {option.price !== null ? <div className="text-sm text-slate-600">{formatCurrency(option.price)}</div> : null}
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              {services.burialType !== 'none' ? (
                <div className="mt-4">
                  <div className="mb-2 text-sm font-medium text-slate-700">Service day</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: 'weekday', label: 'Mon–Fri' },
                      { value: 'saturday', label: 'Saturday (+$700)' },
                      { value: 'sunday_holiday', label: 'Sunday / Holiday (double rate)' },
                    ].map((day) => (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => setServices((prev) => ({ ...prev, burialDay: day.value as SelectedServices['burialDay'] }))}
                        className={`rounded-full px-4 py-2 text-sm font-medium ${
                          services.burialDay === day.value ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                  {services.burialDay === 'saturday' ? (
                    <p className="mt-3 text-sm font-medium text-amber-800">
                      Saturday overtime begins after 12:00 PM at {formatCurrency(PRICES.OVERTIME_RATE)} per hour.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <label className="rounded-2xl border border-slate-200 p-4 md:col-span-3">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={services.headstone}
                  onChange={(e) => setServices((prev) => ({ ...prev, headstone: e.target.checked }))}
                  className="mt-1 h-4 w-4"
                />
                <div>
                  <div className="font-semibold text-slate-900">Headstone package</div>
                  <div className="mt-1 text-sm text-slate-600">{formatCurrency(PRICES.HEADSTONE_PACKAGE)}</div>
                  <div className="mt-2 text-sm leading-6 text-slate-600">
                    Includes one standard headstone, foundation, and up to 90 characters of wording.
                  </div>
                </div>
              </div>
            </label>
          </div>
        </SectionCard>

        {hasService ? (
          <SectionCard>
            <SectionTitle number="2" title="Estimated price summary" />
            <div className="rounded-2xl bg-slate-900 p-6 text-white">
              <div className="space-y-4">
                {pricing.items.map((item) => (
                  <div key={`${item.label}-${item.amount}`} className="flex flex-col justify-between gap-1 border-b border-slate-700 pb-4 last:border-b-0 last:pb-0 md:flex-row md:items-start">
                    <div>
                      <div className="font-medium">{item.label}</div>
                      {item.note ? <div className="text-sm text-slate-300">{item.note}</div> : null}
                    </div>
                    <div className="font-semibold">{formatCurrency(item.amount)}</div>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-700 pt-4 text-xl font-bold">
                <span>Estimated total</span>
                <span>{formatCurrency(pricing.subtotal)}</span>
              </div>
              <p className="mt-3 text-sm text-slate-300">
                Overtime charges are not included unless specifically listed above.
              </p>
            </div>
          </SectionCard>
        ) : null}

        <SectionCard>
          <SectionTitle number="3" title="Important restrictions" />
          <div className="grid gap-4 md:grid-cols-3">
            <WarningCard
              tone="red"
              title="No add-ons during burial"
              body="Services cannot be changed or added on the day of burial. Any special request must be approved and paid in advance."
            />
            <WarningCard
              title="Overtime charges apply"
              body={`Delays, including late arrival of the deceased, may result in overtime charges of ${formatCurrency(PRICES.OVERTIME_RATE)} per hour.`}
            />
            <WarningCard
              title="Headstone limits"
              body="Only one headstone is allowed per grave. No ledger stones. Wording is limited to 90 characters."
            />
          </div>
        </SectionCard>

        <SectionCard>
          <SectionTitle number="4" title="Full agreement" />
          <p className="mb-4 text-sm text-slate-600">Please scroll through the full terms below before signing.</p>
          <div className="max-h-[34rem] space-y-6 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-5">
            {AGREEMENT_SECTIONS.map((section) => (
              <div key={section.heading} className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">{section.heading}</h3>
                {section.content.map((block, index) => (
                  <AgreementBlockRenderer key={`${section.heading}-${index}`} block={block} />
                ))}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard>
          <SectionTitle number="5" title="Your information" />
          <div className="grid gap-4 md:grid-cols-2">
            <InputField label="Full name" required value={formData.fullName} onChange={updateField('fullName')} error={errors.fullName} />
            <InputField label="Phone number" required value={formData.phone} onChange={updateField('phone')} error={errors.phone} />
            <div className="md:col-span-2">
              <InputField label="Email address" type="email" required value={formData.email} onChange={updateField('email')} error={errors.email} />
            </div>
          </div>
        </SectionCard>

        <SectionCard>
          <SectionTitle number="6" title="Agreement and signature" />
          <div ref={signSectionRef} className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              {AGREEMENT_ACKNOWLEDGMENT}
            </div>

            <label className="flex gap-3 rounded-2xl border border-slate-200 p-4">
              <input type="checkbox" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setErrors((prev) => ({ ...prev, agreed: undefined })); }} className="mt-1 h-5 w-5" />
              <span className="text-sm leading-6 text-slate-700">
                I have read and agree to the full Cemetery Purchase, Burial, and Headstone Agreement above.
              </span>
            </label>
            {errors.agreed ? <p className="text-sm text-red-600">{errors.agreed}</p> : null}

            <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-900">Please confirm each item below:</p>
              <label className="flex gap-3 text-sm text-slate-700">
                <input type="checkbox" checked={acknowledgments.overtimeCharges} onChange={() => toggleAck('overtimeCharges')} className="mt-1 h-4 w-4" />
                <span>I understand that overtime charges of {formatCurrency(PRICES.OVERTIME_RATE)} per hour may apply if there are delays.</span>
              </label>
              <label className="flex gap-3 text-sm text-slate-700">
                <input type="checkbox" checked={acknowledgments.noAddOns} onChange={() => toggleAck('noAddOns')} className="mt-1 h-4 w-4" />
                <span>I understand that no add-ons or service changes will be allowed at the time of burial.</span>
              </label>
              <label className="flex gap-3 text-sm text-slate-700">
                <input type="checkbox" checked={acknowledgments.headstoneRules} onChange={() => toggleAck('headstoneRules')} className="mt-1 h-4 w-4" />
                <span>I understand that only one standard headstone is allowed and wording is limited to 90 characters.</span>
              </label>
              {errors.acknowledgments ? <p className="text-sm text-red-600">{errors.acknowledgments}</p> : null}
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-900">Electronic signature <span className="text-red-600">*</span></p>
              <SignatureCanvas onChange={(data) => { setSignature(data); setErrors((prev) => ({ ...prev, signature: undefined })); }} error={Boolean(errors.signature)} />
              {errors.signature ? <p className="mt-2 text-sm text-red-600">{errors.signature}</p> : null}
              <p className="mt-3 text-sm text-slate-500">Your signature will be recorded with the server date and time when submitted.</p>
            </div>

            {submitResult && !submitResult.success ? (
              <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitResult.message}
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-slate-900 px-6 py-4 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting agreement…' : 'Sign and submit agreement'}
            </button>
          </div>
        </SectionCard>
      </div>
    </main>
  );
}
