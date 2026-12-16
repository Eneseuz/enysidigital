import type { ServiceId } from '@/data/services';

export type ServiceContent = {
  code: string;
  title: string;
  description: string;
  listLabel: string;
  list: string[];
  /** short explanation for each list item, same order as `list` */
  details: string[];
};

export type Dictionary = {
  meta: { title: string; description: string };
  intro: { status: string };
  nav: {
    services: string;
    projects: string;
    about: string;
    contact: string;
    menu: string;
    close: string;
    switchTo: string;
  };
  hero: {
    eyebrow: string;
    lines: [string, string, string];
    sub: string;
    cta: string;
    scroll: string;
    coords: string;
  };
  services: {
    eyebrow: string;
    title: string;
    hintPointer: string;
    hintTouch: string;
    close: string;
    start: string;
    panelLabel: string;
    items: Record<ServiceId, ServiceContent>;
  };
  projects: {
    eyebrow: string;
    title: string;
    note: string;
    soon: string;
    slots: { sector: string; label: string }[];
    featured: {
      label: string;
      client: string;
      sector: string;
      summary: string;
      servicesLabel: string;
      services: string[];
      soundOn: string;
      soundOff: string;
      play: string;
      pause: string;
    };
    twin: {
      label: string;
      client: string;
      sector: string;
      summary: string;
      servicesLabel: string;
      services: string[];
      explore: string;
      viewerTitle: string;
      newTab: string;
      close: string;
      loading: string;
      instagram: string;
    };
  };
  about: {
    eyebrow: string;
    title: string;
    body: string;
    principles: { title: string; text: string }[];
  };
  contact: {
    eyebrow: string;
    title: string;
    sub: string;
    name: string;
    company: string;
    service: string;
    servicePlaceholder: string;
    message: string;
    submit: string;
    note: string;
    direct: string;
    whatsapp: string;
    email: string;
    social: string;
    required: string;
    waGreeting: string;
    waName: string;
    waCompany: string;
    waService: string;
    waMessage: string;
  };
  footer: { rights: string; top: string };
  fallback: string;
};
