export const CEMETERY_NAME = '[Cemetery Name]';
export const CEMETERY_ADDRESS = '[Cemetery Address]';
export const CONTACT_TITLE = 'Cemetery Administrator';
export const CONTACT_PHONE = '(516) 445-5549';
export const AGREEMENT_VERSION = 'v1.1-2026-04-17';

export type AgreementBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; rows: Array<{ label: string; value: string }> }
  | { type: 'warning'; text: string };

export interface AgreementSection {
  heading: string;
  content: AgreementBlock[];
}

export const AGREEMENT_SECTIONS: AgreementSection[] = [
  {
    heading: '1. Grave Purchase',
    content: [
      { type: 'paragraph', text: 'Thank you for considering a burial plot with our cemetery. Our goal is to make this process clear and easy to follow so there are no surprises later.' },
      {
        type: 'table',
        rows: [
          { label: 'Price per grave', value: '$5,500' },
          { label: 'Perpetual care contribution', value: '25% of each grave sale is allocated to perpetual care for long-term cemetery maintenance' },
        ],
      },
      {
        type: 'list',
        items: [
          'The grave purchase includes the grave plot and perpetual care only.',
          'Burial services, headstone services, and any other charges are separate unless specifically listed.',
        ],
      },
    ],
  },
  {
    heading: '2. Burial / Opening Fees',
    content: [
      {
        type: 'table',
        rows: [
          { label: 'Monday–Friday single depth burial', value: '$1,800' },
          { label: 'Monday–Friday double depth burial', value: '$2,000' },
          { label: 'Saturday surcharge', value: '$700 added to the burial price above' },
          { label: 'Saturday overtime', value: '$300 per hour after 12:00 PM' },
          { label: 'Latest Saturday burial time', value: '3:00 PM, unless approved in advance for religious accommodation' },
          { label: 'Sunday and holiday burials', value: 'Double the standard burial rate' },
        ],
      },
      {
        type: 'paragraph',
        text: 'Recognized holidays are New Year’s Day, Memorial Day, Independence Day, Thanksgiving Day, and Christmas Day.',
      },
    ],
  },
  {
    heading: '3. Delays and Overtime',
    content: [
      {
        type: 'warning',
        text: 'If the deceased arrives late, or if the burial is delayed for reasons outside cemetery control, overtime charges may apply.',
      },
      {
        type: 'list',
        items: [
          'Saturday overtime begins after 12:00 PM at $300 per hour.',
          'The purchaser or family is responsible for coordinating timing with the funeral home and any third parties.',
          'Overtime charges are not included in the initial estimate unless specifically listed.',
        ],
      },
    ],
  },
  {
    heading: '4. Headstone Package',
    content: [
      {
        type: 'table',
        rows: [
          { label: 'Headstone package price', value: '$3,500' },
          { label: 'What is included', value: 'One standard headstone, concrete foundation, and up to 90 characters of inscription' },
        ],
      },
      {
        type: 'paragraph',
        text: 'No additional wording beyond 90 characters is permitted.',
      },
    ],
  },
  {
    heading: '5. Headstone and Grave Restrictions',
    content: [
      {
        type: 'list',
        items: [
          'No ledger stones are allowed on top of the grave.',
          'Only one headstone is allowed per grave.',
          'The only customization permitted is the wording on the headstone, limited to 90 total characters.',
          'Maximum headstone dimensions are 36 inches wide, 42 inches high including the base, and 12 inches deep.',
          'No borders, enclosures, railings, coverings, decorative structures, or other add-ons are permitted.',
          'Any non-compliant installation may be denied, removed, or corrected at the purchaser’s expense.',
        ],
      },
    ],
  },
  {
    heading: '6. No Add-Ons During Burial',
    content: [
      {
        type: 'warning',
        text: 'No add-on services, changes, or special requests will be permitted at the time of burial.',
      },
      {
        type: 'list',
        items: [
          'Any non-standard request must be submitted in advance.',
          'Any approved request must be confirmed in writing and paid before services are scheduled.',
        ],
      },
    ],
  },
  {
    heading: '7. Payment Terms',
    content: [
      {
        type: 'list',
        items: [
          'Payment for the grave plot is due before the purchase is finalized.',
          'Burial fees must be paid before burial services are scheduled.',
          'Headstone fees must be paid before installation.',
          'No services will be provided until payment has been received.',
        ],
      },
    ],
  },
  {
    heading: '8. Contact Information',
    content: [
      {
        type: 'table',
        rows: [
          { label: 'Contact title', value: CONTACT_TITLE },
          { label: 'Phone', value: CONTACT_PHONE },
        ],
      },
    ],
  },
];

export const AGREEMENT_ACKNOWLEDGMENT =
  'By checking the boxes below and signing electronically, I confirm that I have read, understood, and agreed to the pricing, rules, restrictions, and responsibilities described in this agreement.';
