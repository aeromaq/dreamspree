/* Fixed wording used by the enquiry and Travel Cart forms. Company details (phones,
   email, address, hours) are edited in the CMS: Settings → Company details. */

/** Service names used by the enquiry form. */
export const SERVICE_LABELS: Record<string, string> = {
  tours: 'Tours & Packages', visa: 'Visa Assistance', flights: 'Flights', hotels: 'Hotels', transport: 'Private Transportation',
  cruises: 'Cruises', insurance: 'Travel Insurance', corporate: 'Corporate Travel', consult: 'Talk to a Consultant',
  booking: 'Package Booking Request', quote: 'Travel Cart Quotation',
};

export const CONTACT_CHANNELS = ['Viber', 'WhatsApp', 'Messenger', 'Phone call', 'Email'];

export const CONSENT = 'I agree that Dreamspree may use these details to contact me about this request.';
/** Under the send button of every form. */
export const PRIVACY_NOTE = 'Your details are emailed to our consultant team and used only to reply to you.';
