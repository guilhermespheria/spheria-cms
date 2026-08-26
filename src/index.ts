// import type { Core } from '@strapi/strapi';

const PUBLIC_READ_CONTENT_TYPES = [
  'sphera',
  'industry',
  'solution',
  'case-study',
  'job-opening',
  'insight',
  'testimonial',
  'partner',
];

const MARKETING_CONTENT_TYPES = [
  'sphera',
  'industry',
  'solution',
  'case-study',
  'insight',
  'testimonial',
  'partner',
  'navigation',
];

const HR_CONTENT_TYPES = ['job-opening'];

async function seedPublicReadPermissions(strapi: any) {
  const publicRole = await strapi
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });

  if (!publicRole) {
    strapi.log.warn('[bootstrap] Public role not found — skipping public permission seed.');
    return;
  }

  let granted = 0;
  for (const ct of PUBLIC_READ_CONTENT_TYPES) {
    for (const method of ['find', 'findOne']) {
      const action = `api::${ct}.${ct}.${method}`;
      const existing = await strapi
        .query('plugin::users-permissions.permission')
        .findOne({ where: { action, role: publicRole.id } });

      if (!existing) {
        await strapi.query('plugin::users-permissions.permission').create({
          data: { action, role: publicRole.id },
        });
        granted += 1;
      }
    }
  }

  // Navigation is a Single Type — only `find` exists (there's only ever
  // one document, no `findOne` by id).
  const navigationAction = 'api::navigation.navigation.find';
  const existingNavPermission = await strapi
    .query('plugin::users-permissions.permission')
    .findOne({ where: { action: navigationAction, role: publicRole.id } });
  if (!existingNavPermission) {
    await strapi.query('plugin::users-permissions.permission').create({
      data: { action: navigationAction, role: publicRole.id },
    });
    granted += 1;
  }

  strapi.log.info(
    `[bootstrap] Public API read permissions: ${granted} newly granted, ${
      PUBLIC_READ_CONTENT_TYPES.length * 2 + 1 - granted
    } already present.`,
  );
}

async function seedAdminRole(
  strapi: any,
  { name, description, subjects }: { name: string; description: string; subjects: string[] },
) {
  let role = await strapi.db.query('admin::role').findOne({ where: { name } });

  if (!role) {
    role = await strapi.service('admin::role').create({ name, description });
    strapi.log.info(`[bootstrap] Created admin role "${name}".`);
  } else {
    strapi.log.info(`[bootstrap] Admin role "${name}" already exists — refreshing permissions.`);
  }

  const actions = ['create', 'read', 'update', 'delete', 'publish'];
  const permissions = subjects.flatMap((subject) =>
    actions.map((action) => ({
      action: `plugin::content-manager.explorer.${action}`,
      subject: `api::${subject}.${subject}`,
      // Omitting `fields` (rather than passing ['*']) is what Strapi reads
      // as "every field allowed" — `fields: ['*']` is instead parsed as a
      // literal field named "*", which matches nothing and hides every
      // real field in the detail view even though the list still shows.
      conditions: [],
    })),
  );

  await strapi.service('admin::role').assignPermissions(role.id, permissions);
  strapi.log.info(`[bootstrap] Assigned ${permissions.length} permissions to "${name}".`);
}

// ---- Content migrated 1:1 from the Next.js site's app/lib/data/*.ts ----

const SPHERAS = [
  { code: 'sTECH', name: 'Architecture & emerging technology', slug: 'stech', description: 'Construimos sistemas, plataformas y datos con arquitecturas modernas, abiertas y listas para IA.' },
  { code: 'sDATA', name: 'Data, AI & intelligent decisions', slug: 'sdata', description: 'Conectamos datos, IA y negocio para transformar decisiones en impacto.' },
  { code: 'sMOVE', name: 'Experience & creative impact', slug: 'smove', description: 'Transformamos la comunicación en resultados a través de creatividad digital, marketing con datos y experiencias que inspiran.' },
  { code: 'sFLOW', name: 'Digital experience, automation & transformation', slug: 'sflow', description: 'Conectamos personas, canales y procesos con experiencias inteligentes, adaptativas y diseñadas para crecer.' },
  { code: 'sCARE', name: 'Health, technology & humanity', slug: 'scare', description: 'Aplicamos inteligencia y tecnología para ofrecer cuidado más humano, eficiente y predictivo.' },
  { code: 'sLABS', name: 'Innovation accelerator', slug: 'slabs', description: 'El acelerador de ideas, productos y soluciones que dan forma al futuro digital de SPHERIA.' },
];

const INDUSTRIES = [
  { title: '[Banca & Servicios Financieros]', slug: 'banca-servicios-financieros', description: '[Soluciones para instituciones financieras enfocadas en seguridad, escalabilidad y experiencia del cliente.]' },
  { title: '[Salud]', slug: 'salud', description: '[Tecnología aplicada al cuidado de la salud, desde gestión clínica hasta analítica predictiva.]' },
  { title: '[Retail & Consumo]', slug: 'retail-consumo', description: '[Plataformas de comercio y experiencia de cliente omnicanal.]' },
  { title: '[Manufactura & Industria]', slug: 'manufactura-industria', description: '[Automatización, IoT y optimización de procesos productivos.]' },
  { title: '[Sector Público]', slug: 'sector-publico', description: '[Modernización de servicios digitales para instituciones públicas.]' },
  { title: '[Energía & Utilities]', slug: 'energia-utilities', description: '[Transformación digital para redes de energía y servicios esenciales.]' },
];

const SOLUTIONS = [
  { title: '[Modernización de plataformas core]', slug: 'modernizacion-plataformas-core', description: '[Paquete de solución para migrar sistemas legacy a arquitecturas cloud-native, con acompañamiento end-to-end.]' },
  { title: '[IA aplicada a operaciones]', slug: 'ia-aplicada-operaciones', description: '[Implementación de casos de uso de IA generativa y predictiva integrados a procesos de negocio existentes.]' },
  { title: '[Experiencia digital unificada]', slug: 'experiencia-digital-unificada', description: '[Diseño y desarrollo de experiencias omnicanal conectadas con datos y automatización.]' },
];

const PARTNERS = [
  { name: 'SAP', description: '[Partner estratégico SAP, con equipos certificados para implementar y evolucionar soluciones core de negocio a gran escala.]', featured: true },
  { name: '[Partner 2]', description: '[Breve descripción de la alianza y qué resuelve en conjunto con SPHERIA.]', featured: true },
  { name: '[Partner 3]', description: '[Breve descripción de la alianza y qué resuelve en conjunto con SPHERIA.]', featured: true },
  { name: '[Partner 4]', description: '[Breve descripción de la alianza y qué resuelve en conjunto con SPHERIA.]', featured: true },
  { name: '[Partner 5]', description: '', featured: false },
  { name: '[Partner 6]', description: '', featured: false },
  { name: '[Partner 7]', description: '', featured: false },
  { name: '[Partner 8]', description: '', featured: false },
  { name: '[Partner 9]', description: '', featured: false },
  { name: '[Partner 10]', description: '', featured: false },
];

const CASE_STUDIES = [
  { client: '[Cliente A]', kpi: '+35%', result: 'eficiencia operativa', description: '[Modernización de plataforma core con arquitectura cloud-native.]' },
  { client: '[Cliente B]', kpi: '-40%', result: 'tiempo de entrega', description: '[Automatización de procesos end-to-end con IA aplicada.]' },
  { client: '[Cliente C]', kpi: '+2.5x', result: 'conversión digital', description: '[Rediseño de experiencia digital omnicanal.]' },
];

// `sphereSlug` matches a Sphera's `slug` field — resolved to a real relation
// at seed time by seedInsights() below, not stored as-is.
const INSIGHTS = [
  { slug: 'ia-generativa-arquitectura-empresarial', title: '[Cómo la IA generativa está transformando la arquitectura empresarial]', sphereSlug: 'stech', date: null, excerpt: '[Un vistazo a cómo las organizaciones están repensando sus plataformas core.]' },
  { slug: 'senales-dato-no-listo-para-ia', title: '[5 señales de que tu dato no está listo para IA]', sphereSlug: 'sdata', date: null, excerpt: '[Checklist práctico para evaluar la madurez de datos de tu organización.]' },
  { slug: 'futuro-cuidado-salud-predictivo', title: '[El futuro del cuidado de salud es predictivo]', sphereSlug: 'scare', date: null, excerpt: '[Cómo la tecnología está habilitando un modelo de salud más humano y anticipado.]' },
];

const TESTIMONIALS = [
  { quote: '[SPHERIA nos ayudó a repensar por completo nuestra arquitectura tecnológica, con resultados medibles en tiempo récord.]', author: '[Nombre Apellido]', role: '[Cargo, Empresa]' },
  { quote: '[El equipo combina profundidad técnica con una comprensión real del negocio. Eso marcó la diferencia.]', author: '[Nombre Apellido]', role: '[Cargo, Empresa]' },
  { quote: '[Encontramos en SPHERIA un partner que entiende tanto la tecnología como el impacto que debe tener en el negocio.]', author: '[Nombre Apellido]', role: '[Cargo, Empresa]' },
];

const JOB_OPENINGS = [
  { title: '[Arquitecto/a de Soluciones Cloud]', department: 'sTECH', location: '[Madrid, España]', type: 'Híbrido', summary: '[Diseñarás arquitecturas cloud-native para clientes enterprise, de la mano de nuestro equipo de plataformas.]', isOpen: true },
  { title: '[Data Scientist Senior]', department: 'sDATA', location: '[Remoto — LATAM]', type: 'Remoto', summary: '[Modelos predictivos e IA aplicada a problemas reales de negocio, con datos de producción.]', isOpen: true },
  { title: '[Diseñador/a de Producto]', department: 'sMOVE', location: '[Barcelona, España]', type: 'Híbrido', summary: '[Diseño de experiencias digitales end-to-end, desde investigación hasta el detalle de interacción.]', isOpen: true },
  { title: '[Consultor/a de Automatización]', department: 'sFLOW', location: '[Remoto — Europa]', type: 'Remoto', summary: '[Automatización de procesos y flujos de trabajo para clientes de distintas industrias.]', isOpen: true },
];

// ---- Navigation (Single Type, migrated from navigation.ts + megaMenu.ts) --

const SOLUTIONS_MEGA_MENU = [
  {
    heading: 'SAP',
    links: [{ label: 'SAP CX' }, { label: 'SAP Business One' }, { label: 'SAP S/4HANA' }],
  },
  {
    heading: 'Salesforce',
    links: [
      { label: 'CRM' },
      { label: 'Commerce' },
      { label: 'VTEX', sublinks: [{ label: 'Commerce' }] },
    ],
  },
  {
    heading: 'AI and Automation',
    links: [
      { label: 'Moderniser' },
      { label: 'Intelligent Order Reply' },
      { label: 'Intera' },
      { label: 'Middleware Experts' },
      { label: 'CX Monitoring' },
      { label: 'Custom Development' },
    ],
  },
  {
    heading: 'Marketing and BI',
    links: [
      { label: 'Marketing 360 & Analytics' },
      { label: 'Digital Commerce' },
      { label: 'Business Intelligence' },
      { label: 'UX/UI & Product Design' },
    ],
  },
  {
    heading: 'Experts',
    links: [
      { label: 'Experts on Demand' },
      { label: 'AMSmart' },
      { label: 'UaaS' },
      {
        label: 'Backoffice and Compliance',
        sublinks: [{ label: 'Backoffice services' }, { label: 'Verifactu Compliance' }],
      },
    ],
  },
];

const SPHERAS_MEGA_MENU = [
  {
    heading: 'sTECH',
    links: [
      { label: 'Arquitectura cloud' },
      { label: 'Ingeniería de plataformas' },
      { label: 'Modernización legacy' },
    ],
  },
  {
    heading: 'sDATA',
    links: [{ label: 'Data & IA' }, { label: 'Analítica avanzada' }, { label: 'Gobierno de datos' }],
  },
  {
    heading: 'sMOVE',
    links: [
      { label: 'Creatividad digital' },
      { label: 'Marketing con datos' },
      { label: 'Experiencia de marca' },
    ],
  },
  {
    heading: 'sFLOW',
    links: [
      { label: 'Automatización' },
      { label: 'Experiencia digital' },
      { label: 'Transformación de procesos' },
    ],
  },
  {
    heading: 'sCARE',
    links: [
      { label: 'Salud digital' },
      { label: 'Cuidado predictivo' },
      { label: 'Tecnología clínica' },
    ],
  },
];

const NAVIGATION_ITEMS = [
  { label: 'Spheras', href: '/spheras', megaMenuColumns: SPHERAS_MEGA_MENU },
  { label: 'Solutions', href: '/solutions', megaMenuColumns: SOLUTIONS_MEGA_MENU },
  { label: 'Industries', href: '/industries', megaMenuColumns: [] },
  { label: 'Partnerships', href: '/partnerships', megaMenuColumns: [] },
  { label: 'Cases', href: '/cases', megaMenuColumns: [] },
  { label: 'Insights', href: '/insights', megaMenuColumns: [] },
  { label: 'Spherians', href: '/spherians', megaMenuColumns: [] },
];

async function seedNavigation(strapi: any) {
  const uid = 'api::navigation.navigation';
  const existing = await strapi.documents(uid).findFirst();
  if (existing) {
    strapi.log.info('[bootstrap] Navigation: entry already present — skipping.');
    return;
  }

  await strapi.documents(uid).create({
    data: { items: NAVIGATION_ITEMS },
    status: 'published',
  });
  strapi.log.info(`[bootstrap] Navigation: seeded ${NAVIGATION_ITEMS.length} items.`);
}

async function seedCollection(strapi: any, uid: string, label: string, records: Record<string, any>[]) {
  const existingCount = await strapi.db.query(uid).count();
  if (existingCount > 0) {
    strapi.log.info(`[bootstrap] ${label}: ${existingCount} entries already present — skipping.`);
    return;
  }

  for (const data of records) {
    await strapi.documents(uid).create({ data, status: 'published' });
  }
  strapi.log.info(`[bootstrap] ${label}: seeded ${records.length} entries.`);
}

// Insights need their `sphera` relation resolved from a slug — handled
// separately from the generic seedCollection(). Also self-heals: if entries
// already exist from before the category→sphera migration (no relation
// populated), it wipes and recreates them rather than leaving them broken.
async function seedInsights(strapi: any) {
  const uid = 'api::insight.insight';
  const existing = await strapi.db.query(uid).findMany({ populate: ['sphera'] });
  const needsMigration = existing.length === 0 || existing.some((e: any) => !e.sphera);

  if (!needsMigration) {
    strapi.log.info(`[bootstrap] Insights: ${existing.length} entries already present — skipping.`);
    return;
  }

  if (existing.length > 0) {
    strapi.log.info(`[bootstrap] Insights: ${existing.length} entries missing the sphera relation — recreating.`);
    await strapi.db.query(uid).deleteMany({ where: { id: { $in: existing.map((e: any) => e.id) } } });
  }

  const spheras = await strapi.db.query('api::sphera.sphera').findMany();
  const sphereIdBySlug = new Map(spheras.map((s: any) => [s.slug, s.documentId]));

  for (const { sphereSlug, ...data } of INSIGHTS) {
    const sphereDocumentId = sphereIdBySlug.get(sphereSlug);
    await strapi.documents(uid).create({
      data: { ...data, ...(sphereDocumentId ? { sphera: { connect: [{ documentId: sphereDocumentId }] } } : {}) },
      status: 'published',
    });
  }
  strapi.log.info(`[bootstrap] Insights: seeded ${INSIGHTS.length} entries with sphera relation.`);
}

async function seedContent(strapi: any) {
  await seedCollection(strapi, 'api::sphera.sphera', 'Spheras', SPHERAS);
  await seedCollection(strapi, 'api::industry.industry', 'Industries', INDUSTRIES);
  await seedCollection(strapi, 'api::solution.solution', 'Solutions', SOLUTIONS);
  await seedCollection(strapi, 'api::partner.partner', 'Partners', PARTNERS);
  await seedCollection(strapi, 'api::case-study.case-study', 'Case Studies', CASE_STUDIES);
  await seedInsights(strapi);
  await seedCollection(strapi, 'api::testimonial.testimonial', 'Testimonials', TESTIMONIALS);
  await seedCollection(strapi, 'api::job-opening.job-opening', 'Job Openings', JOB_OPENINGS);
}

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   *
   * One-off seed, safe to leave in place — every step below is idempotent
   * (skips/refreshes what already exists instead of duplicating).
   */
  async bootstrap({ strapi }: any) {
    try {
      await seedPublicReadPermissions(strapi);
    } catch (err) {
      strapi.log.error('[bootstrap] Failed to seed public permissions:', err);
    }

    try {
      await seedAdminRole(strapi, {
        name: 'Marketing',
        description: 'Edits general site content — everything except Job Openings.',
        subjects: MARKETING_CONTENT_TYPES,
      });
    } catch (err) {
      strapi.log.error('[bootstrap] Failed to seed Marketing admin role:', err);
    }

    try {
      await seedAdminRole(strapi, {
        name: 'HR',
        description: 'Manages Job Openings only.',
        subjects: HR_CONTENT_TYPES,
      });
    } catch (err) {
      strapi.log.error('[bootstrap] Failed to seed HR admin role:', err);
    }

    try {
      await seedContent(strapi);
    } catch (err) {
      strapi.log.error('[bootstrap] Failed to seed placeholder content:', err);
    }

    try {
      await seedNavigation(strapi);
    } catch (err) {
      strapi.log.error('[bootstrap] Failed to seed navigation:', err);
    }
  },
};
