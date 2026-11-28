export const CAR_MAKES_MODELS = {
  Toyota: [
    'Hilux', 'Land Cruiser Prado', 'Land Cruiser 200', 'Land Cruiser 300', 'Fortuner',
    'RAV4', 'Vitz', 'Corolla', 'Corolla Cross', 'Yaris', 'Ractis', 'RunX', 'Allex',
    'Ist', 'Passo', 'Aqua', 'Prius', 'Camry', 'Avanza', 'Rush', 'Noah', 'Voxy',
    'Hiace', 'Coaster', 'Dyna', 'Mark X', 'Crown', 'Harrier', 'C-HR', 'Auris', 'Belta'
  ],
  'Mercedes-Benz': [
    'C-Class', 'C180', 'C200', 'C220', 'C300', 'E-Class', 'E200', 'E250', 'E300',
    'S-Class', 'A-Class', 'B-Class', 'CLA', 'GLA', 'GLC', 'GLE', 'GLS', 'G-Class',
    'ML350', 'X-Class', 'Sprinter', 'Vito'
  ],
  Ford: [
    'Ranger', 'Ranger Wildtrak', 'Ranger Raptor', 'Everest', 'EcoSport', 'Territory',
    'Focus', 'Fiesta', 'Mustang', 'Explorer', 'Escape', 'F-150', 'Transit'
  ],
  Nissan: [
    'Navara', 'NP300 Hardbody', 'NP200', 'X-Trail', 'Qashqai', 'Juke', 'Patrol',
    'Tiida', 'Note', 'March', 'Micra', 'Almera', 'Magnite', 'Kicks', 'Murano',
    'Pathfinder', 'Dualis', 'Sylphy', 'Caravan', 'NV350'
  ],
  BMW: [
    'Série 1', 'Série 3', '320i', '320d', '330i', 'Série 5', '520d', '530i',
    'Série 7', 'X1', 'X3', 'X4', 'X5', 'X6', 'X7', 'Z4', 'M3', 'M4', 'iX3'
  ],
  Hyundai: [
    'Tucson', 'Santa Fe', 'Creta', 'Kona', 'Grand i10', 'i20', 'i30', 'Accent',
    'Elantra', 'Sonata', 'Palisade', 'Venue', 'H-1', 'H100'
  ],
  Volkswagen: [
    'Amarok', 'Polo', 'Polo Vivo', 'Golf', 'Golf GTI', 'Tiguan', 'Touareg',
    'T-Cross', 'T-Roc', 'Jetta', 'Passat', 'Caddy', 'Transporter', 'Crafter'
  ],
  Mitsubishi: [
    'L200 Triton', 'Pajero', 'Pajero Sport', 'Outlander', 'ASX', 'Eclipse Cross',
    'Lancer', 'Colt', 'Mirage', 'Xpander', 'Canter'
  ],
  Mazda: [
    'BT-50', 'CX-3', 'CX-5', 'CX-30', 'CX-9', 'Mazda2', 'Mazda3', 'Mazda6',
    'Demio', 'Axela', 'Atenza', 'Verisa', 'Biante'
  ],
  Honda: [
    'Fit', 'Civic', 'CR-V', 'HR-V', 'Accord', 'City', 'Jazz', 'Vezel',
    'BR-V', 'WR-V', 'Pilot', 'Odyssey'
  ],
  Kia: [
    'Sportage', 'Sorento', 'Seltos', 'Sonet', 'Picanto', 'Rio', 'Cerato',
    'Optima', 'Carnival', 'K2700', 'Soul'
  ],
  Suzuki: [
    'Swift', 'Jimny', 'Vitara', 'Grand Vitara', 'S-Presso', 'Alto', 'Baleno',
    'Celerio', 'Dzire', 'Ertiga', 'Fronx', 'Ignis', 'SX4'
  ],
  Isuzu: [
    'D-Max', 'MU-X', 'KB250', 'KB300', 'NQR', 'NPR'
  ],
  'Land Rover': [
    'Range Rover', 'Range Rover Sport', 'Range Rover Evoque', 'Range Rover Velar',
    'Discovery', 'Discovery Sport', 'Defender', 'Freelander 2'
  ],
  Audi: [
    'A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron'
  ],
  Jeep: [
    'Wrangler', 'Grand Cherokee', 'Cherokee', 'Compass', 'Renegade', 'Gladiator'
  ],
  Chevrolet: [
    'Camaro', 'Cruze', 'Spark', 'Aveo', 'Captiva', 'Trailblazer', 'Tahoe', 'Utility'
  ],
  Subaru: [
    'Forester', 'Outback', 'XV', 'Crosstrek', 'Impreza', 'Legacy', 'WRX'
  ],
  Renault: [
    'Kwid', 'Duster', 'Sandero', 'Clio', 'Captur', 'Koleos', 'Megane', 'Triber'
  ],
  Peugeot: [
    '208', '2008', '308', '3008', '5008', 'Landtrek', 'Partner'
  ],
  Haval: [
    'Jolion', 'H6', 'H2', 'H9', 'Dargo'
  ],
  Chery: [
    'Tiggo 4 Pro', 'Tiggo 7 Pro', 'Tiggo 8 Pro', 'Tiggo 2'
  ],
  BYD: [
    'Atto 3', 'Dolphin', 'Seal', 'Song Plus', 'Han', 'Tang'
  ],
  Lexus: [
    'RX 350', 'NX 300', 'LX 570', 'LX 600', 'IS 250', 'ES 350', 'UX 250h'
  ],
  Volvo: [
    'XC40', 'XC60', 'XC90', 'S60', 'S90', 'V60'
  ],
  Porsche: [
    'Cayenne', 'Macan', 'Panamera', '911', 'Taycan'
  ]
}

export const ALL_CAR_MAKES = Object.keys(CAR_MAKES_MODELS).sort((a, b) => a.localeCompare(b))

export const DEFAULT_CAR_FEATURES = [
  'Direcção Assistida',
  'Sistema ABS',
  'Airbag do Condutor',
  'Airbag do Passageiro',
  'Climatização Automática',
  'Ar Condicionado',
  'Volante Multifunções',
  'Janelas Eléctricas Dianteiras',
  'Jantes de Liga Leve',
  'Sensor de Estacionamento',
  'Câmara de Retaguarda',
  'Apple CarPlay / Android Auto',
  'Bancos em Couro',
  'Tecto Panorâmico',
  'Cruise Control',
  'Tracção 4x4'
]

/**
 * Returns known models for a given make, or all models across makes if make is empty/custom.
 */
export function getModelsForMake(make) {
  if (!make) {
    return [...new Set(Object.values(CAR_MAKES_MODELS).flat())].sort((a, b) => a.localeCompare(b))
  }
  const key = Object.keys(CAR_MAKES_MODELS).find(
    (k) => k.toLowerCase() === String(make).trim().toLowerCase()
  )
  if (key) {
    return CAR_MAKES_MODELS[key]
  }
  return [...new Set(Object.values(CAR_MAKES_MODELS).flat())].sort((a, b) => a.localeCompare(b))
}

