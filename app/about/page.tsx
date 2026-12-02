import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AboutContent from '@/components/AboutContent';

export const metadata: Metadata = {
  title: 'Our Story',
  description:
    'Bag and craft makers since 2014, working exclusively with batik and kain pelikat. 100% handmade in Terengganu & Damansara, PJ.',
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <AboutContent />
      <Footer />
    </>
  );
}
