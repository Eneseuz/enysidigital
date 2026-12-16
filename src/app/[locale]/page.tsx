import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { serviceIds, type ServiceId } from '@/data/services';
import { SceneLoader } from '@/components/scene/SceneLoader';
import { ScrollDirector } from '@/components/ui/ScrollDirector';
import { Intro } from '@/components/ui/Intro';
import { Nav } from '@/components/ui/Nav';
import { Hero } from '@/components/ui/Hero';
import { ServicesSection } from '@/components/ui/ServicesSection';
import { ServicePanel } from '@/components/ui/ServicePanel';
import { Projects } from '@/components/ui/Projects';
import { About } from '@/components/ui/About';
import { Contact } from '@/components/ui/Contact';
import { Footer } from '@/components/ui/Footer';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const labels = Object.fromEntries(serviceIds.map((id) => [id, dict.services.items[id].code])) as Record<
    ServiceId,
    string
  >;

  return (
    <>
      <Intro status={dict.intro.status} />
      <SceneLoader labels={labels} fallback={dict.fallback} />
      <ScrollDirector />
      <Nav dict={dict.nav} locale={locale} />
      <main>
        <Hero dict={dict.hero} />
        <ServicesSection dict={dict.services} />
        <Projects dict={dict.projects} />
        <About dict={dict.about} />
        <Contact dict={dict.contact} services={dict.services.items} />
      </main>
      <ServicePanel dict={dict.services} />
      <Footer dict={dict.footer} slogan={dict.hero.eyebrow} />
    </>
  );
}
