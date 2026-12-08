export type Testimonial = {
  quote: string;
  name: string;
  /** e.g. "CTO" or "Product Lead". */
  role: string;
  company?: string;
  /** Optional link to the person's LinkedIn / site. */
  href?: string;
};

// TODO: add real quotes from clients, teammates, or managers. The home page
// section stays hidden until this has at least one entry.
export const testimonials: Testimonial[] = [];
