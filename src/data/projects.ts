import type { Category, Language } from './content';

type Localized = Record<Language, string>;
const l = (es: string, en: string): Localized => ({ es, en });

interface Project {
  id: string;
  title: Localized;
  summary: Localized;
  category: Exclude<Category, 'all'>;
  role: Localized;
  context: Localized;
  period: Localized;
  tags: string[];
  challenge: Localized;
  approach: Localized;
  result: Localized;
  steps: Localized[];
  metrics?: { value: string; label: Localized }[];
  store?: 'Domus ES' | 'Kalenza PT';
  link?: { label: Localized; url: string };
  screenshots?: {
    src: string;
    alt: Localized;
    caption: Localized;
    kind: 'desktop' | 'mobile';
  }[];
}

const repository = (name: string) => ({
  label: l('Ver repositorio', 'View repository'),
  url: `https://github.com/Joha-Developer/${name}`,
});

export const projects: Project[] = [
  {
    id: 'ecommerce-espana',
    title: l('E-commerce España', 'E-commerce Spain'),
    summary: l('Landings de producto para Domus ES, desarrolladas en WordPress con foco en compra móvil.', 'Product landing pages for Domus ES, built in WordPress for mobile shoppers.'),
    category: 'ecommerce',
    role: l('Desarrollo web e-commerce', 'E-commerce web development'),
    context: l('España · Ecom Enterprise', 'Spain · Ecom Enterprise'),
    period: l('Nov 2025 – Dic 2026', 'Nov 2025 – Dec 2026'),
    tags: ['WordPress', 'WooCommerce', 'Breakdance', 'Elementor Pro', 'SEO', 'CRO'],
    challenge: l('Producir páginas de venta para el mercado español que presentaran el producto con claridad y funcionaran bien desde una pantalla pequeña.', 'Produce sales pages for the Spanish market that explain each product clearly and work well on a small screen.'),
    approach: l('Maqueté desde móvil con WordPress, Breakdance y Elementor Pro. Combiné jerarquía semántica, SEO on-page, copy orientado a conversión e imágenes asistidas por IA basadas en referencias reales.', 'I built mobile-first layouts with WordPress, Breakdance and Elementor Pro. I combined semantic hierarchy, on-page SEO, conversion-focused copy and AI-assisted imagery grounded in real references.'),
    result: l('La producción incluyó más de 200 landings desarrolladas directamente en WordPress. Esta selección destacada muestra 2 páginas de Domus ES (HollyCover y Core) con capturas en ambos tamaños y copias estáticas.', 'Production included more than 200 landing pages built directly in WordPress. This curated selection highlights 2 Domus ES pages (HollyCover & Core) with both viewport captures and static copies.'),
    steps: [],
    metrics: [{ value: '+200', label: l('Landings en WordPress', 'WordPress landing pages') }, { value: '2', label: l('Landings destacadas', 'Featured landings') }, { value: '100%', label: l('Diseño mobile-first', 'Mobile-first design') }],
    store: 'Domus ES',
  },
  {
    id: 'ecommerce-portugal',
    title: l('E-commerce Portugal', 'E-commerce Portugal'),
    summary: l('Landings localizadas a portugués de Portugal para Kalenza PT, con trabajo en Shopify y WordPress.', 'Landing pages localized for Kalenza PT in European Portuguese, with work in Shopify and WordPress.'),
    category: 'ecommerce',
    role: l('Desarrollo y localización e-commerce', 'E-commerce development and localization'),
    context: l('Portugal · Ecom Enterprise', 'Portugal · Ecom Enterprise'),
    period: l('Nov 2025 – Dic 2026', 'Nov 2025 – Dec 2026'),
    tags: ['Shopify', 'WordPress', 'PageFly', 'Breakdance', 'PT-PT', 'CRO'],
    challenge: l('Adaptar páginas de producto al público portugués y trasladar la maquetación entre plataformas conservando su estructura comercial.', 'Adapt product pages for Portuguese shoppers and move layouts between platforms while preserving their sales structure.'),
    approach: l('Trabajé con Shopify y PageFly, y adapté landings a WordPress con Breakdance. El trabajo abarcó localización PT-PT, copy persuasivo, maquetación mobile-first e imágenes de producto asistidas por IA.', 'I worked with Shopify and PageFly and adapted landing pages to WordPress with Breakdance. The work covered European Portuguese localization, persuasive copy, mobile-first layout and AI-assisted product imagery.'),
    result: l('Cerca de 100 páginas del trabajo e-commerce en Shopify se adaptaron a WordPress. La galería destacada reúne 2 páginas de Kalenza PT (MedicRest y BikeAura) para consultar el resultado en ambos tamaños.', 'Around 100 Shopify pages from the e-commerce work were adapted to WordPress. The featured gallery highlights 2 Kalenza PT pages (MedicRest & BikeAura) to review at both viewport sizes.'),
    steps: [],
    metrics: [{ value: '~100', label: l('Páginas de Shopify adaptadas a WordPress', 'Shopify pages adapted to WordPress') }, { value: '2', label: l('Landings destacadas', 'Featured landings') }, { value: 'PT-PT', label: l('Localización para Portugal', 'Localization for Portugal') }],
    store: 'Kalenza PT',
  },
  {
    id: 'ruiz-digital',
    title: l('Ruiz Digital', 'Ruiz Digital'),
    summary: l('Sitio corporativo con una estructura clara y maquetación responsive.', 'Corporate website with a clear structure and responsive layouts.'),
    category: 'web',
    role: l('Desarrollo web', 'Web development'),
    context: l('Sitio corporativo', 'Corporate website'),
    period: l('Disponible en línea', 'Live website'),
    tags: ['Responsive', 'Frontend'],
    challenge: l('Presentar la agencia y sus servicios en un sitio corporativo fácil de recorrer en escritorio y móvil.', 'Present the agency and its services on a corporate website that is easy to navigate on desktop and mobile.'),
    approach: l('El trabajo se centró en una maquetación moderna, una jerarquía clara y un diseño responsive, con el rendimiento como criterio de desarrollo.', 'The work focused on a modern layout, a clear information hierarchy and responsive design, with performance as a development consideration.'),
    result: l('El sitio está disponible en su dominio oficial y permite revisar el diseño y la navegación en el producto publicado.', 'The site is available on its official domain, where the published design and navigation can be explored.'),
    steps: [l('Estructura del sitio', 'Site structure'), l('Maquetación responsive', 'Responsive layout'), l('Sitio corporativo', 'Corporate website')],
    link: { label: l('Visitar sitio oficial', 'Visit official site'), url: 'https://ruizdigital.io/' },
    screenshots: [
      {
        src: 'projects/ruiz-digital/desktop-fullpage.webp',
        alt: l('Sitio completo de Ruiz Digital en escritorio', 'Full Ruiz Digital desktop website'),
        caption: l('Vista escritorio completa (1440px) — Haz scroll para recorrer toda la web.', 'Full desktop view (1440px) — Scroll to explore the entire site.'),
        kind: 'desktop',
      },
      {
        src: 'projects/ruiz-digital/mobile.webp',
        alt: l('Ruiz Digital en móvil', 'Ruiz Digital mobile view'),
        caption: l('Vista móvil (390×844) — Navegación responsive y lectura limpia.', 'Mobile view (390×844) — Responsive navigation and clean readability.'),
        kind: 'mobile',
      },
    ],
  },
  {
    id: 'tema-shopify',
    title: l('Tema personalizado de Shopify', 'Custom Shopify theme'),
    summary: l('Tema propio en desarrollo, con secciones modulares y foco en rendimiento e-commerce.', 'A personal theme in development with modular sections and a focus on e-commerce performance.'),
    category: 'ecommerce',
    role: l('Desarrollo de temas', 'Theme development'),
    context: l('Proyecto propio', 'Personal project'),
    period: l('En desarrollo', 'In development'),
    tags: ['Shopify', 'Liquid', 'JSON'],
    challenge: l('Crear un tema de tienda adaptable a distintos catálogos y composiciones desde el editor de Shopify.', 'Create a storefront theme adaptable to different catalogs and layouts from the Shopify editor.'),
    approach: l('La arquitectura se plantea en Liquid con plantillas, secciones y bloques reutilizables. La modularidad permite configurar la composición de cada vista de tienda.', 'The architecture uses Liquid templates, reusable sections and blocks. This modular structure lets editors configure storefront views.'),
    result: l('El proyecto sigue en desarrollo. La hoja de ruta contempla consolidar secciones y bloques, revisar los recorridos de compra y validar el rendimiento de la tienda.', 'The project remains in development. The roadmap covers consolidating sections and blocks, reviewing shopping journeys and validating storefront performance.'),
    steps: [l('Plantillas Liquid', 'Liquid templates'), l('Secciones configurables', 'Configurable sections'), l('Bloques reutilizables', 'Reusable blocks')],
    screenshots: [
      {
        src: 'projects/tema-shopify/desktop-fullpage.webp',
        kind: 'desktop',
        alt: l('Tema de Shopify en desarrollo en escritorio', 'Desktop view of the Shopify theme in development'),
        caption: l('Vista previa local · Escritorio (1440 px)', 'Local preview · Desktop (1440 px)'),
      },
      {
        src: 'projects/tema-shopify/mobile.webp',
        kind: 'mobile',
        alt: l('Tema de Shopify en desarrollo en móvil', 'Mobile view of the Shopify theme in development'),
        caption: l('Vista previa local · Móvil (390 px)', 'Local preview · Mobile (390 px)'),
      },
    ],
  },
  {
    id: 'roi-calculator',
    title: l('ROI Calculator', 'ROI Calculator'),
    summary: l('Aplicación web interactiva para calcular el retorno de inversión.', 'An interactive web application for calculating return on investment.'),
    category: 'web',
    role: l('Desarrollo frontend', 'Frontend development'),
    context: l('Herramienta web', 'Web tool'),
    period: l('Código en GitHub', 'Code on GitHub'),
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    challenge: l('Facilitar el cálculo del retorno de una inversión desde una interfaz web.', 'Make return on investment easy to calculate from a web interface.'),
    approach: l('La herramienta reúne una interfaz en HTML5 y CSS3 con lógica de cálculo dinámica en JavaScript. Sirve para explorar cómo varía el retorno al cambiar los valores de entrada.', 'The tool combines an HTML5 and CSS3 interface with dynamic calculation logic in JavaScript. It lets users explore how changing inputs changes the return.'),
    result: l('La aplicación permite consultar el ROI de forma interactiva. El repositorio contiene la implementación.', 'The application provides an interactive way to calculate ROI. The repository contains the implementation.'),
    steps: [l('Datos de entrada', 'Input values'), l('Cálculo en JavaScript', 'JavaScript calculation'), l('Retorno de inversión', 'Return on investment')],
    link: repository('ROI-Calculator'),
    screenshots: [
      {
        src: 'projects/roi-calculator/desktop.webp',
        alt: l('ROI Calculator ejecutándose en escritorio', 'ROI Calculator running on desktop'),
        caption: l('Captura real en ejecución (preset Executive Boardroom: 150 leads, $52,500/mo, 29.4x ROI).', 'Live app capture (Executive Boardroom preset: 150 leads, $52,500/mo, 29.4x ROI).'),
        kind: 'desktop',
      },
      {
        src: 'projects/roi-calculator/mobile.webp',
        alt: l('ROI Calculator en móvil', 'ROI Calculator mobile view'),
        caption: l('Vista móvil responsive (390×844) con controles táctiles y resultados en vivo.', 'Responsive mobile view (390×844) with touch controls and live results.'),
        kind: 'mobile',
      },
    ],
  },
  {
    id: 'proyecto-pr2',
    title: l('Proyecto PR2', 'PR2 Project'),
    summary: l('Software de escritorio en C++ y Qt para Ingeniería de Sistemas en la ULA.', 'A C++ and Qt desktop application for Systems Engineering at ULA.'),
    category: 'engineering',
    role: l('Desarrollo de software', 'Software development'),
    context: l('Ingeniería de Sistemas · ULA', 'Systems Engineering · ULA'),
    period: l('Proyecto académico', 'Academic project'),
    tags: ['C++', 'Qt', 'ULA'],
    challenge: l('Construir una aplicación de escritorio en el contexto de la formación en Ingeniería de Sistemas.', 'Build a desktop application as part of the Systems Engineering program.'),
    approach: l('El desarrollo reúne la lógica de aplicación en C++ y una interfaz de escritorio con Qt. El ejercicio integra programación y construcción de interfaces dentro de una misma aplicación.', 'The development combines C++ application logic with a Qt desktop interface. The assignment brings programming and interface development together in a single application.'),
    result: l('El repositorio permite consultar el código del proyecto y revisar cómo se integra C++ con Qt.', 'The repository makes the project code available for reviewing how C++ and Qt fit together.'),
    steps: [l('Interfaz Qt', 'Qt interface'), l('Lógica en C++', 'C++ logic'), l('Aplicación de escritorio', 'Desktop application')],
    link: repository('ProyectoPR2'),
    screenshots: [
      {
        src: 'projects/proyecto-pr2/desktop.webp',
        alt: l('Ficha técnica de Proyecto PR2 (C++17 / Qt 6)', 'PR2 Project technical overview (C++17 / Qt 6)'),
        caption: l('Resumen visual técnico basado en el código fuente C++17 / Qt 6, productos.csv y el logo ParaisoLogo.svg del repositorio.', 'Technical visual summary built from the C++17 / Qt 6 source code, productos.csv, and ParaisoLogo.svg from the repository.'),
        kind: 'desktop',
      },
    ],
  },
  {
    id: 'microprocesador-8bits',
    title: l('Microprocesador de 8 bits', '8-bit Microprocessor'),
    summary: l('Proyecto de diseño lógico y simulación para Arquitectura de Computadores en la ULA.', 'A logic design and simulation project for Computer Architecture at ULA.'),
    category: 'engineering',
    role: l('Diseño lógico y simulación', 'Logic design and simulation'),
    context: l('Arquitectura de Computadores · ULA', 'Computer Architecture · ULA'),
    period: l('Proyecto académico', 'Academic project'),
    tags: ['ULA', '8-bit'],
    challenge: l('Representar el funcionamiento de un microprocesador de 8 bits en un proyecto de Arquitectura de Computadores.', 'Model how an 8-bit microprocessor works in a Computer Architecture project.'),
    approach: l('El trabajo se centró en el diseño lógico de la arquitectura y en la simulación del procesador para estudiar su funcionamiento.', 'The work focused on the logic design of the architecture and on simulating the processor to study its behavior.'),
    result: l('El repositorio documenta el proyecto académico y reúne el material para revisar el diseño.', 'The repository documents the academic project and gathers the material needed to review the design.'),
    steps: [l('Arquitectura de 8 bits', '8-bit architecture'), l('Diseño lógico', 'Logic design'), l('Simulación', 'Simulation')],
    link: repository('Microprocesador-8bits'),
    screenshots: [
      {
        src: 'projects/microprocesador-8bits/desktop.webp',
        alt: l('Simulador de Microprocesador de 8 bits ejecutando Fibonacci', '8-bit Microprocessor simulator running Fibonacci'),
        caption: l('Captura real del simulador C++20 + SystemC 3.0.2 en ejecución (programa fibonacci, 68 ciclos, pipeline IF/ID/EX/MEM/WB, CPI 1.28).', 'Live capture of the C++20 + SystemC 3.0.2 simulator running (fibonacci program, 68 cycles, IF/ID/EX/MEM/WB pipeline, CPI 1.28).'),
        kind: 'desktop',
      },
    ],
  },
];

export const pageCopy = {
  es: {
    landingNav: 'Landings', archiveCta: 'Ver selección destacada (4 landings)', backHome: 'Volver al inicio', viewCase: 'Ver caso de estudio',
    archiveIntro: 'Explora páginas de producto para España y Portugal. Compara las vistas de escritorio y móvil o abre la copia estática de cada landing.',
    gallery: 'Galería de landings', search: 'Buscar por producto', marketFilter: 'Filtrar por mercado', all: 'Todas', spain: 'España', portugal: 'Portugal',
    role: 'Rol', context: 'Mercado o tipo', period: 'Período o estado', challenge: 'Desafío', approach: 'Enfoque y solución', result: 'Resultado e impacto',
    visual: 'Estructura del proyecto', previous: 'Proyecto anterior', next: 'Siguiente proyecto', pagination: 'Navegación de proyectos',
    missing: 'Página no encontrada', missingBody: 'La dirección no corresponde a una página del portafolio.',
    results: (count: number) => count === 1 ? '1 landing visible' : `${count} landings visibles`,
  },
  en: {
    landingNav: 'Landings', archiveCta: 'View featured selection (4 landings)', backHome: 'Back to home', viewCase: 'View case study',
    archiveIntro: 'Explore product pages for Spain and Portugal. Compare desktop and mobile views or open the static copy of each landing page.',
    gallery: 'Landing page gallery', search: 'Search by product', marketFilter: 'Filter by market', all: 'All', spain: 'Spain', portugal: 'Portugal',
    role: 'Role', context: 'Market or type', period: 'Period or status', challenge: 'Challenge', approach: 'Approach and solution', result: 'Outcome and impact',
    visual: 'Project structure', previous: 'Previous project', next: 'Next project', pagination: 'Project navigation',
    missing: 'Page not found', missingBody: 'This address does not match a page in the portfolio.',
    results: (count: number) => count === 1 ? '1 landing page shown' : `${count} landing pages shown`,
  },
};
