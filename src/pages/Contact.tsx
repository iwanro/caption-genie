import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import { ContactForm } from '@/components/landing/ContactForm';

const ContactPage = () => {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto py-16 sm:py-24">
        <ContactForm />
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;