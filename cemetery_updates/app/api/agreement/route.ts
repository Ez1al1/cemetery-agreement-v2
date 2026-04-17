import { NextRequest, NextResponse } from 'next/server';
import { AGREEMENT_VERSION } from '@/lib/agreementContent';
import { hasSelectedService } from '@/lib/pricing';
import { saveAgreement } from '@/lib/storage';
import type { AgreementSubmission } from '@/types/agreement';

function getIpAddress(request: NextRequest): string | null {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) return forwardedFor.split(',')[0].trim();
  return request.headers.get('x-real-ip');
}

async function sendConfirmationEmail(_email: string, _name: string, _referenceId: string) {
  // Intentionally left as a stub for now.
  // Replace this with Resend, SendGrid, or your preferred email provider before launch.
  return;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<AgreementSubmission>;

    if (!body.formData?.fullName?.trim()) {
      return NextResponse.json({ success: false, message: 'Full name is required.' }, { status: 400 });
    }

    if (!body.formData?.email?.trim()) {
      return NextResponse.json({ success: false, message: 'Email is required.' }, { status: 400 });
    }

    if (!body.formData?.phone?.trim()) {
      return NextResponse.json({ success: false, message: 'Phone number is required.' }, { status: 400 });
    }

    if (!body.services || !hasSelectedService(body.services)) {
      return NextResponse.json({ success: false, message: 'At least one service must be selected.' }, { status: 400 });
    }

    if (!body.agreedToTerms) {
      return NextResponse.json({ success: false, message: 'Agreement acceptance is required.' }, { status: 400 });
    }

    if (!body.acknowledgments?.overtimeCharges || !body.acknowledgments?.noAddOns || !body.acknowledgments?.headstoneRules) {
      return NextResponse.json({ success: false, message: 'All required acknowledgments must be accepted.' }, { status: 400 });
    }

    if (!body.signatureData?.startsWith('data:image/')) {
      return NextResponse.json({ success: false, message: 'A valid signature is required.' }, { status: 400 });
    }

    const submission: AgreementSubmission = {
      agreementVersion: AGREEMENT_VERSION,
      serverTimestamp: new Date().toISOString(),
      ipAddress: getIpAddress(request),
      formData: body.formData,
      services: body.services,
      pricing: body.pricing ?? { items: [], subtotal: 0 },
      signatureData: body.signatureData,
      agreedToTerms: true,
      acknowledgments: body.acknowledgments,
    };

    const referenceId = saveAgreement(submission);
    await sendConfirmationEmail(submission.formData.email, submission.formData.fullName, referenceId);

    return NextResponse.json({
      success: true,
      referenceId,
      message: 'Agreement submitted successfully.',
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'We could not save your agreement. Please try again or contact us directly.' },
      { status: 500 },
    );
  }
}
