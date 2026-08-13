import { ServiceCategory } from '../types';
import cadeirasImg from '../assets/images/cadeiras_estofadas_1786657245742.jpg';
import recamierImg from '../assets/images/recamier_cabeceira_1786657354669.jpg';

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'sofa',
    title: 'Sofá',
    shortDescription: 'Higienização profunda, remoção de ácaros, manchas e odores.',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
    badge: 'A partir de R$ 150',
    minPrice: 150,
    options: [
      { id: 'sofa-2', name: 'Sofá 2 Lugares', price: 150, priceNote: 'R$ 150,00', estimatedTime: '1h20' },
      { id: 'sofa-3', name: 'Sofá 3 Lugares', price: 179, priceNote: 'R$ 179,00', estimatedTime: '1h40', popular: true },
      { id: 'sofa-4', name: 'Sofá 4 Lugares', price: 210, priceNote: 'R$ 210,00', estimatedTime: '2h' },
      { id: 'sofa-5', name: 'Sofá 5 Lugares (Retrátil / Em L)', price: 250, priceNote: 'R$ 250,00', estimatedTime: '2h30' },
      { id: 'sofa-6', name: 'Sofá 6 Lugares / Canto Grande', price: 289, priceNote: 'R$ 289,00', estimatedTime: '3h' },
    ],
  },
  {
    id: 'colchao',
    title: 'Colchão',
    shortDescription: 'Sanitização antialérgica profunda e eliminação de ácaros e fungos.',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
    badge: 'A partir de R$ 100',
    minPrice: 100,
    options: [
      { id: 'colchao-solteiro', name: 'Colchão Solteiro', price: 100, priceNote: 'R$ 100,00', estimatedTime: '1h' },
      { id: 'colchao-solteirao', name: 'Colchão Solteirão (Viúva)', price: 130, priceNote: 'R$ 130,00', estimatedTime: '1h10' },
      { id: 'colchao-casal', name: 'Colchão Casal Padrão', price: 150, priceNote: 'R$ 150,00', estimatedTime: '1h20', popular: true },
      { id: 'colchao-queen', name: 'Colchão Queen Size', price: 180, priceNote: 'R$ 180,00', estimatedTime: '1h30' },
      { id: 'colchao-king', name: 'Colchão King Size', price: 220, priceNote: 'R$ 220,00', estimatedTime: '2h' },
    ],
  },
  {
    id: 'cadeiras',
    title: 'Cadeiras',
    shortDescription: 'Limpeza e revitalização de estofados de cadeiras residenciais e comerciais.',
    image: cadeirasImg,
    badge: 'A partir de R$ 50',
    minPrice: 50,
    options: [
      { id: 'cadeira-jantar-assento', name: 'Cadeiras de Jantar (Apenas Assento - 6 un)', price: 150, priceNote: 'R$ 150,00 (6 un)', estimatedTime: '1h' },
      { id: 'cadeira-jantar-completa', name: 'Cadeiras de Jantar (Assento + Encosto - 6 un)', price: 180, priceNote: 'R$ 180,00 (6 un)', estimatedTime: '1h30', popular: true },
      { id: 'cadeira-escritorio', name: 'Cadeira de Escritório ou Gamer (unidade)', price: 50, priceNote: 'R$ 50,00 / un', estimatedTime: '45min' },
    ],
  },
  {
    id: 'poltronas',
    title: 'Poltronas',
    shortDescription: 'Cuidado especializado para poltronas decorativas, reclináveis e de amamentação.',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    badge: 'A partir de R$ 65',
    minPrice: 65,
    options: [
      { id: 'poltrona-simples', name: 'Poltrona Simples / Decorativa (unidade)', price: 65, priceNote: 'R$ 65,00 / un', estimatedTime: '50min' },
      { id: 'poltrona-reclinavel', name: 'Poltrona do Papai / Reclinável (unidade)', price: 75, priceNote: 'R$ 75,00 / un', estimatedTime: '1h20', popular: true },
      { id: 'poltrona-amamentacao', name: 'Poltrona de Amamentação + Puff', price: 110, priceNote: 'R$ 110,00', estimatedTime: '1h30' },
    ],
  },
  {
    id: 'recamier',
    title: 'Recamier e Cabeceiras',
    shortDescription: 'Higienização de calçadeiras de cama, puffs baú e cabeceiras estofadas.',
    image: recamierImg,
    badge: 'A partir de R$ 90',
    minPrice: 90,
    options: [
      { id: 'recamier-calcadeira', name: 'Recamier / Calçadeira de Cama', price: 110, priceNote: 'R$ 110,00', estimatedTime: '1h' },
      { id: 'cabeceira-estofada', name: 'Cabeceira Estofada (Casal / Queen / King)', price: 150, priceNote: 'R$ 150,00', estimatedTime: '1h15', popular: true },
      { id: 'puff-bau', name: 'Puff Grande / Baú Estofado', price: 90, priceNote: 'R$ 90,00', estimatedTime: '45min' },
    ],
  },
  {
    id: 'tapetes',
    title: 'Tapetes e Carpetes',
    shortDescription: 'Lavagem técnica a seco e semi-seco com neutralização de odores.',
    image: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=800&q=80',
    badge: 'A partir de R$ 100',
    minPrice: 100,
    options: [
      { id: 'tapete-pequeno', name: 'Tapete Pequeno (até 2,00m x 1,50m)', price: 100, priceNote: 'R$ 100,00', estimatedTime: '1h' },
      { id: 'tapete-grande', name: 'Tapete Grande (acima de 2,00m x 2,00m)', price: 180, priceNote: 'R$ 180,00', estimatedTime: '1h45', popular: true },
      { id: 'carpete-residencial', name: 'Carpete Residencial / Comercial (por m²)', price: 25, priceNote: 'R$ 25,00 / m²', estimatedTime: '2h+' },
    ],
  },
  {
    id: 'impermeabilizacao',
    title: 'Impermeabilização',
    shortDescription: 'Proteção blindada contra líquidos, manchas de café, suco e sujeiras.',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
    badge: 'A partir de R$ 120',
    minPrice: 120,
    options: [
      { id: 'impermeab-sofa', name: 'Blindagem & Impermeabilização de Sofá', price: 190, priceNote: 'R$ 190,00', estimatedTime: '1h', popular: true },
      { id: 'impermeab-poltrona-cadeiras', name: 'Impermeabilização de Cadeiras ou Poltronas', price: 120, priceNote: 'R$ 120,00', estimatedTime: '1h' },
    ],
  },
];

export const DF_REGIONS = [
  'Plano Piloto (Asa Sul / Asa Norte)',
  'Águas Claras',
  'Taguatinga (Norte / Sul)',
  'Ceilândia',
  'Guará (I e II)',
  'Sudoeste / Octogonal',
  'Noroeste',
  'Lago Sul',
  'Lago Norte',
  'Vicente Pires',
  'Park Way',
  'Gama',
  'Samambaia',
  'Sobradinho',
  'Cruzeiro',
  'Riacho Fundo (I e II)',
  'Recanto das Emas',
  'Santa Maria',
  'Jardim Botânico / Mangueiral',
  'Outra Região do DF / Entorno',
];

