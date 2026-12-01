import type { Metadata } from 'next';
import { ContactForm } from '../../components/ContactForm';

export const metadata: Metadata = { title: 'Contact — Moshe Rosenfeld' };

export default function ContactPage() {
  return (
    <div className="page page-contact">
      <ContactForm headingLevel={1} />
    </div>
  );
}
