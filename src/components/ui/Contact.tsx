'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { Dictionary } from '@/i18n';
import { servicesGeo, type ServiceId } from '@/data/services';
import { site, whatsappLink } from '@/config/site';
import { useExperience } from '@/store/useExperience';
import styles from './Contact.module.css';

type Props = {
  dict: Dictionary['contact'];
  services: Dictionary['services']['items'];
};

export function Contact({ dict, services }: Props) {
  const formService = useExperience((s) => s.formService);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState<ServiceId | ''>('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: boolean; message?: boolean }>({});

  // pre-select the service chosen in the globe panel
  useEffect(() => {
    if (formService) setService(formService);
  }, [formService]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = { name: !name.trim(), message: !message.trim() };
    setErrors(next);
    if (next.name || next.message) return;

    const lines = [
      dict.waGreeting,
      '',
      `${dict.waName}: ${name.trim()}`,
      company.trim() ? `${dict.waCompany}: ${company.trim()}` : null,
      service ? `${dict.waService}: ${services[service].title}` : null,
      '',
      `${dict.waMessage}:`,
      message.trim(),
    ].filter((l): l is string => l !== null);

    window.open(whatsappLink(lines.join('\n')), '_blank', 'noopener,noreferrer');
  };

  const socials = site.socials.filter((s) => s.url);

  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title">
      <div className={styles.lead}>
        <p className="micro" data-reveal>
          {dict.eyebrow}
        </p>
        <h2 id="contact-title" className={styles.title} data-reveal>
          {dict.title.replace(' Digital.', '')} <span className={styles.accent}>Digital.</span>
        </h2>
        <p className={styles.sub} data-reveal>
          {dict.sub}
        </p>

        <div className={styles.direct} data-reveal>
          <p className="micro">{dict.direct}</p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={styles.directLink}>
            <span className={styles.directLabel}>{dict.whatsapp}</span>
            <span>{site.phoneDisplay}</span>
          </a>
          {site.email && (
            <a href={`mailto:${site.email}`} className={styles.directLink}>
              <span className={styles.directLabel}>{dict.email}</span>
              <span>{site.email}</span>
            </a>
          )}
          {socials.length > 0 && (
            <div className={styles.socials}>
              {socials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate data-reveal>
        <span className={styles.formCorner} aria-hidden="true" />
        <div className={styles.field}>
          <label htmlFor="c-name">{dict.name}</label>
          <input
            id="c-name"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name || undefined}
            aria-describedby={errors.name ? 'c-name-err' : undefined}
          />
          {errors.name && (
            <span id="c-name-err" className={styles.error}>
              {dict.required}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="c-company">{dict.company}</label>
          <input
            id="c-company"
            name="company"
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="c-service">{dict.service}</label>
          <div className={styles.selectWrap}>
            <select
              id="c-service"
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value as ServiceId | '')}
            >
              <option value="">{dict.servicePlaceholder}</option>
              {servicesGeo.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.num} — {services[g.id].title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="c-message">{dict.message}</label>
          <textarea
            id="c-message"
            name="message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={errors.message || undefined}
            aria-describedby={errors.message ? 'c-message-err' : undefined}
          />
          {errors.message && (
            <span id="c-message-err" className={styles.error}>
              {dict.required}
            </span>
          )}
        </div>

        <button type="submit" className={styles.submit}>
          <span>{dict.submit}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <p className={styles.note}>{dict.note}</p>
      </form>
    </section>
  );
}
