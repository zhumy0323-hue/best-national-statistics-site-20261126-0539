// Aldermere National Statistics — demonstration dataset.
// All figures are a self-consistent modelled series compiled for this site by the
// Aldermere National Statistics Office (ANS) for the 2025 Statistical Yearbook.
// Years 2015-2025. Money in Aldermere crowns (ALC); 1 ALC ≈ 0.92 USD (2025 avg).

export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
export const LATEST = 2025;

export const COUNTRY = {
  name: 'Aldermere',
  fullName: 'The Republic of Aldermere',
  capital: 'Kingsford',
  areaKm2: 48210,
  currency: 'Aldermere crown (ALC)',
  office: 'Aldermere National Statistics Office',
  motto: 'Figures you can trust, open to everyone.',
};

// National series, one value per year (index matches YEARS).
export const SERIES = {
  population:      { label: 'Population', unit: 'people', values: [5120300, 5154800, 5191200, 5229400, 5268100, 5289400, 5312700, 5349800, 5381200, 5402600, 5421800] },
  gdp:             { label: 'Gross domestic product', unit: 'ALC bn', values: [118.4, 122.1, 126.8, 131.5, 135.9, 128.7, 136.2, 144.8, 149.3, 153.1, 158.4] },
  gdpPerCapita:    { label: 'GDP per capita', unit: 'ALC', values: [23124, 23691, 24425, 25145, 25797, 24331, 25637, 27068, 27745, 28340, 29218] },
  inflation:       { label: 'Consumer price inflation', unit: '%', values: [0.4, 0.9, 1.6, 2.1, 1.8, 0.6, 2.4, 6.8, 4.9, 2.7, 2.1] },
  unemployment:    { label: 'Unemployment rate', unit: '%', values: [6.8, 6.2, 5.7, 5.1, 4.6, 7.9, 6.4, 5.2, 4.5, 4.3, 4.1] },
  employment:      { label: 'People in work', unit: 'people', values: [2410200, 2445800, 2481300, 2519400, 2557200, 2476100, 2533800, 2594100, 2632800, 2659400, 2683100] },
  lifeExpectancy:  { label: 'Life expectancy at birth', unit: 'years', values: [79.4, 79.6, 79.8, 80.1, 80.4, 80.0, 80.3, 80.7, 81.0, 81.1, 81.2] },
  medianIncome:    { label: 'Median household income', unit: 'ALC / year', values: [41200, 42150, 43300, 44600, 45800, 44900, 46300, 48200, 49800, 51400, 52900] },
  literacy:        { label: 'Adult literacy rate', unit: '%', values: [98.9, 99.0, 99.0, 99.1, 99.1, 99.2, 99.2, 99.3, 99.3, 99.4, 99.4] },
  tertiary:        { label: 'Adults with a tertiary degree', unit: '%', values: [34.2, 35.1, 36.0, 37.2, 38.4, 39.1, 40.2, 41.5, 42.8, 44.0, 45.3] },
  schoolEnrolment:{ label: 'Secondary school enrolment', unit: '%', values: [94.1, 94.5, 94.8, 95.2, 95.6, 94.9, 95.4, 96.1, 96.5, 96.8, 97.1] },
  hospitalBeds:   { label: 'Hospital beds per 10,000 people', unit: 'beds', values: [38.2, 38.0, 37.8, 37.6, 37.4, 38.9, 38.5, 38.1, 37.9, 37.7, 37.5] },
  co2:             { label: 'CO2 emissions', unit: 'Mt', values: [41.2, 40.6, 39.8, 39.1, 38.4, 35.9, 37.2, 36.4, 35.1, 34.2, 33.4] },
  renewables:      { label: 'Renewable share of electricity', unit: '%', values: [28.4, 30.1, 32.6, 35.2, 38.0, 41.3, 44.6, 48.2, 51.7, 55.0, 58.3] },
  forest:          { label: 'Forest cover', unit: '% of land', values: [41.2, 41.3, 41.4, 41.5, 41.6, 41.7, 41.8, 41.9, 42.0, 42.1, 42.2] },
  exports:         { label: 'Exports of goods and services', unit: 'ALC bn', values: [52.3, 54.1, 56.8, 59.6, 61.2, 55.4, 60.9, 67.3, 69.8, 71.6, 74.2] },
  imports:         { label: 'Imports of goods and services', unit: 'ALC bn', values: [49.8, 51.6, 54.0, 57.1, 58.9, 53.8, 58.7, 64.9, 66.4, 67.9, 70.1] },
  publicDebt:      { label: 'General government debt', unit: '% of GDP', values: [58.2, 57.6, 56.9, 55.8, 55.1, 62.4, 60.8, 58.9, 57.2, 56.0, 54.7] },
};

export const REGIONS = [
  { id: 'kingsford', name: 'Kingsford', kind: 'Capital region', population: 1248000, gdpPerCapita: 38400, unemployment: 3.4, lifeExpectancy: 82.1, tertiary: 58.2, renewables: 61.4 },
  { id: 'northgate', name: 'Northgate', kind: 'Region', population: 986000, gdpPerCapita: 27600, unemployment: 4.2, lifeExpectancy: 81.0, tertiary: 42.7, renewables: 72.8 },
  { id: 'eastvale', name: 'Eastvale', kind: 'Region', population: 874000, gdpPerCapita: 25900, unemployment: 4.6, lifeExpectancy: 80.6, tertiary: 39.8, renewables: 49.5 },
  { id: 'southmoor', name: 'Southmoor', kind: 'Region', population: 812000, gdpPerCapita: 24100, unemployment: 5.0, lifeExpectancy: 80.2, tertiary: 36.4, renewables: 44.1 },
  { id: 'westhaven', name: 'Westhaven', kind: 'Region', population: 743000, gdpPerCapita: 26800, unemployment: 3.9, lifeExpectancy: 81.4, tertiary: 44.9, renewables: 66.2 },
  { id: 'isles', name: 'The Isles', kind: 'Island region', population: 259000, gdpPerCapita: 22800, unemployment: 5.8, lifeExpectancy: 80.9, tertiary: 33.1, renewables: 81.6 },
];

// Population by age band, latest year (thousands of people).
export const AGE_BANDS = [
  { band: '0–14', value: 902 },
  { band: '15–24', value: 688 },
  { band: '25–34', value: 754 },
  { band: '35–44', value: 731 },
  { band: '45–54', value: 702 },
  { band: '55–64', value: 689 },
  { band: '65–74', value: 521 },
  { band: '75+', value: 435 },
];

// Employment by sector, latest year (share of all jobs, %).
export const SECTORS = [
  { name: 'Services', share: 68.4, jobs: 1835000 },
  { name: 'Manufacturing', share: 14.2, jobs: 381000 },
  { name: 'Construction', share: 6.8, jobs: 182000 },
  { name: 'Agriculture & fishing', share: 4.1, jobs: 110000 },
  { name: 'Energy & mining', share: 3.5, jobs: 94000 },
  { name: 'Public administration', share: 3.0, jobs: 81000 },
];

// Latest statistical releases, each linking to its section.
export const RELEASES = [
  { date: '2026-11-20', title: 'Labour Force Survey, October 2026: unemployment falls to 4.1%', href: '#/labour', tag: 'Labour' },
  { date: '2026-11-14', title: 'National accounts Q3 2026: GDP up 1.1% on the quarter', href: '#/economy', tag: 'Economy' },
  { date: '2026-11-07', title: 'Population estimates 2025: Aldermere reaches 5.42 million', href: '#/population', tag: 'Population' },
  { date: '2026-10-30', title: 'Education outcomes 2025: tertiary attainment passes 45%', href: '#/education', tag: 'Education' },
  { date: '2026-10-22', title: 'Health in figures 2025: life expectancy 81.2 years', href: '#/health', tag: 'Health' },
  { date: '2026-10-15', title: 'Environment 2025: renewables reach 58.3% of electricity', href: '#/environment', tag: 'Environment' },
];

// Searchable indicator index used by the header search and the Data page.
export const INDICATORS = [
  { name: 'Population', key: 'population', section: 'Population', href: '#/population' },
  { name: 'Gross domestic product (GDP)', key: 'gdp', section: 'Economy', href: '#/economy' },
  { name: 'GDP per capita', key: 'gdpPerCapita', section: 'Economy', href: '#/economy' },
  { name: 'Consumer price inflation', key: 'inflation', section: 'Economy', href: '#/economy' },
  { name: 'Unemployment rate', key: 'unemployment', section: 'Labour', href: '#/labour' },
  { name: 'People in work', key: 'employment', section: 'Labour', href: '#/labour' },
  { name: 'Life expectancy at birth', key: 'lifeExpectancy', section: 'Health', href: '#/health' },
  { name: 'Median household income', key: 'medianIncome', section: 'Economy', href: '#/economy' },
  { name: 'Adult literacy rate', key: 'literacy', section: 'Education', href: '#/education' },
  { name: 'Tertiary degree holders', key: 'tertiary', section: 'Education', href: '#/education' },
  { name: 'Secondary school enrolment', key: 'schoolEnrolment', section: 'Education', href: '#/education' },
  { name: 'Hospital beds per 10,000 people', key: 'hospitalBeds', section: 'Health', href: '#/health' },
  { name: 'CO2 emissions', key: 'co2', section: 'Environment', href: '#/environment' },
  { name: 'Renewable share of electricity', key: 'renewables', section: 'Environment', href: '#/environment' },
  { name: 'Forest cover', key: 'forest', section: 'Environment', href: '#/environment' },
  { name: 'Exports of goods and services', key: 'exports', section: 'Economy', href: '#/economy' },
  { name: 'Imports of goods and services', key: 'imports', section: 'Economy', href: '#/economy' },
  { name: 'General government debt', key: 'publicDebt', section: 'Economy', href: '#/economy' },
];

export function valueAt(key, year) {
  const s = SERIES[key];
  const i = YEARS.indexOf(year);
  return i < 0 ? null : s.values[i];
}

export function changeSince(key, year, back = 1) {
  const i = YEARS.indexOf(year);
  if (i < back) return null;
  const now = SERIES[key].values[i];
  const then = SERIES[key].values[i - back];
  return { abs: now - then, pct: ((now - then) / Math.abs(then)) * 100 };
}

export function fmt(n, digits = 0) {
  return n.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
