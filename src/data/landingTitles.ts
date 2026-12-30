import type { Language } from './content';
import type { ProductBackup } from './productBackups';

const englishDescriptors: Record<string, string> = {
  amparo: 'Orthopedic Shoes with Hook-and-Loop Straps',
  artbundle: 'Acrylic Brush Markers',
  babynap: 'Baby Cushion',
  barkstop: 'Anti-Bark Calming Device',
  bikeaura: '6-in-1 Position Light',
  blackberry: 'Black Raspberry Seeds',
  brasa: 'Smokeless Barbecue Grill',
  byemold: 'Mold Removal Gel',
  carheat: 'Car Heater and Fan',
  comfybots: 'Fleece-Lined Leather Boots',
  core: 'Orthopedic Pressure Relief Cushion',
  coversoft: 'Quilted Sofa Cover',
  cutterpro: 'Precision Drill Cutter',
  feura: 'Nonstick Frying Pan',
  freshsofa: 'Cooling Sofa Cover',
  hollycover: 'Christmas Chair Covers',
  joy: 'Christmas Door Decoration',
  mandaled: 'Solar Mandala Lamp',
  medicrest: 'Heated Shiatsu Massager',
  noel: 'Foldable Christmas Tree',
};

const kalenzaSpanishDescriptors: Record<string, string> = {
  artbundle: 'Rotuladores Pincel Acrílicos',
  bikeaura: 'Luz de Posición 6 en 1',
  brasa: 'Barbacoa sin Humo',
  carheat: 'Calentador y Ventilador para Automóvil',
  comfybots: 'Botas de Piel con Forro Polar',
  coversoft: 'Funda de Sofá Acolchada',
  cutterpro: 'Cortador de Precisión para Taladro',
  feura: 'Sartén Antiadherente',
  freshsofa: 'Funda Refrescante para Sofá',
  joy: 'Decoración Navideña para Puertas',
  mandaled: 'Lámpara Solar Mandala',
  medicrest: 'Masajeador Shiatsu Termoterapéutico',
  noel: 'Árbol de Navidad Plegable',
};

const domusEnglishDescriptors: Record<string, string> = {
  brasa: 'Compact Smokeless Barbecue Grill',
  freshsofa: 'Premium Cooling Sofa Cover',
};

export function landingTitle(backup: ProductBackup, language: Language) {
  const [market, slug] = backup.id.split('-');
  if (!slug) return backup.title;
  const descriptor = language === 'en'
    ? (market === 'domus' && domusEnglishDescriptors[slug]) || englishDescriptors[slug]
    : market === 'kalenza' && kalenzaSpanishDescriptors[slug];
  return descriptor ? `${backup.title.split(' — ')[0]} — ${descriptor}` : backup.title;
}
