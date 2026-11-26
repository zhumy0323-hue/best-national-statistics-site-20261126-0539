// Aldermere National Statistics — single-page site, hash routes, no network.
// Views: home, population, economy, labour, education, health, environment,
// regions, region detail, data explorer. All controls are live: year pickers
// re-draw the charts and cards, table headers sort, header search jumps to
// indicators, and the Data page downloads a CSV built from the same dataset.

import { YEARS, LATEST, COUNTRY, SERIES, REGIONS, AGE_BANDS, SECTORS, RELEASES, INDICATORS, valueAt, changeSince, fmt } from './data.js';
import { lineChart, barChart, hbarChart, donutChart } from './charts.js';

const app = document.getElementById('app');
let year = LATEST;
let sortState = { key: null, dir: 1 };

const NAV = [
  ['#/', 'Home'], ['#/population', 'Population'], ['#/economy', 'Economy'],
  ['#/labour', 'Labour'], ['#/education', 'Education'], ['#/health', 'Health'],
  ['#/environment', 'Environment'], ['#/regions', 'Regions'], ['#/data', 'Data'],
];

function yearPicker() {
  return `<label for="year">Year</label>
    <select id="year">${YEARS.map((y) => `<option value="${y}"${y === year ? ' selected' : ''}>${y}</option>`).join('')}</select>`;
}

function bindYear() {
  const sel = document.getElementById('year');
  if (sel) sel.addEventListener('change', () => { year = Number(sel.value); render(); });
}

function kpi(key, opts = {}) {
  const v = valueAt(key, year);
  const s = SERIES[key];
  const ch = changeSince(key, year, 1);
  const digits = opts.digits ?? (Math.abs(v) < 100 ? 1 : 0);
  const goodWhenUp = opts.goodWhenUp !== false;
  const up = ch && ch.abs > 0;
  const cls = ch ? ((up === goodWhenUp) ? '' : ' down') : '';
  const delta = ch ? `${up ? '▲' : '▼'} ${fmt(Math.abs(ch.abs), digits)} (${fmt(Math.abs(ch.pct), 1)}%) vs ${year - 1}` : '—';
  return `<div class="kpi"><div class="label">${s.label}</div>
    <div class="value">${fmt(v, digits)} <span class="unit">${s.unit}</span></div>
    <div class="delta${cls}">${delta}</div></div>`;
}

function seriesTable(keys, title) {
  const rows = YEARS.slice().reverse().map((y) => {
    const cells = keys.map((k) => `<td>${fmt(valueAt(k, y), Math.abs(valueAt(k, y)) < 100 ? 1 : 0)}</td>`).join('');
    return `<tr><td><strong>${y}</strong></td>${cells}</tr>`;
  }).join('');
  return `<div class="card"><h3>${title}</h3><div class="table-wrap"><table>
    <thead><tr><th>Year</th>${keys.map((k) => `<th>${SERIES[k].label} (${SERIES[k].unit})</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
}

function sourceNote(text) {
  return `<p class="stat-note"><strong>Source:</strong> ${text} Figures for ${year} are the latest published estimates; earlier years are revised series. All figures on this page come from the Aldermere National Statistics Office dataset shipped with this site — nothing is fetched from the network.</p>`;
}

function sectionHead(title, lede) {
  return `<h1>${title}</h1><p class="lede">${lede}</p>
    <div class="toolbar">${yearPicker()}<span class="note">Change the year — every figure and chart on this page updates.</span></div>`;
}

// ---------- sortable table helper ----------
function sortableTable(headers, rows, renderRow) {
  // headers: [{key, label}]; rows: array of objects; renderRow(r) -> <tr>
  const thead = headers.map((h) =>
    `<th class="sortable" data-key="${h.key}">${h.label}${sortState.key === h.key ? (sortState.dir === 1 ? ' ▲' : ' ▼') : ''}</th>`).join('');
  const sorted = [...rows];
  if (sortState.key) {
    const k = sortState.key;
    sorted.sort((a, b) => {
      const av = a[k], bv = b[k];
      return (typeof av === 'string' ? av.localeCompare(bv) : av - bv) * sortState.dir;
    });
  }
  return `<div class="table-wrap"><table><thead><tr>${thead}</tr></thead><tbody>${sorted.map(renderRow).join('')}</tbody></table></div>`;
}

function bindSort() {
  document.querySelectorAll('th.sortable').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.key;
      if (sortState.key === k) sortState.dir *= -1; else { sortState.key = k; sortState.dir = 1; }
      render();
    });
  });
}

// ---------- views ----------
function homeView() {
  const releases = RELEASES.map((r) =>
    `<div class="release"><span class="date">${r.date}</span><span><span class="rtag">${r.tag}</span><a href="${r.href}">${r.title}</a></span></div>`).join('');
  return `
  <div class="hero"><h1>Statistics for Aldermere, in the open</h1>
    <p>${COUNTRY.motto} Population, the economy, jobs, schools, health and the environment — every figure published by the ${COUNTRY.office}, free for everyone to use.</p>
    <p class="updated">Latest release: Labour Force Survey, October 2026 · Next release: CPI, December 2026 · Data to ${LATEST}</p></div>
  <div class="kpis">${kpi('population')}${kpi('gdp', { digits: 1 })}${kpi('unemployment', { digits: 1, goodWhenUp: false })}${kpi('lifeExpectancy', { digits: 1 })}</div>
  <div class="grid2">
    <div class="card"><h3>Population, 2015–${LATEST}</h3>
      ${lineChart({ values: SERIES.population.values, labels: YEARS.map(String), format: (v) => fmt(v), title: 'Population of Aldermere' })}
      <p class="note">Aldermere grew from ${fmt(SERIES.population.values[0])} people in 2015 to ${fmt(valueAt('population', LATEST))} in ${LATEST} — up ${fmt(changeSince('population', LATEST, 10).pct, 1)}% over the decade. <a href="#/population">Explore population →</a></p></div>
    <div class="card"><h3>GDP, 2015–${LATEST} (ALC bn)</h3>
      ${barChart({ values: SERIES.gdp.values, labels: YEARS.map((y) => String(y).slice(2)), format: (v) => fmt(v, 1), title: 'Gross domestic product' })}
      <p class="note">GDP dipped in 2020, then grew every year since, reaching ALC ${fmt(valueAt('gdp', LATEST), 1)}bn in ${LATEST}. <a href="#/economy">Explore the economy →</a></p></div>
  </div>
  <div class="card"><h3>Latest releases</h3>${releases}
    <p class="note" style="margin-top:.8rem"><a href="#/data">Browse every indicator in the data explorer →</a></p></div>`;
}

function populationView() {
  const ageItems = AGE_BANDS.map((a) => ({ label: a.band + ' years', value: a.value }));
  const regionRows = REGIONS.map((r) => ({ ...r, share: (r.population / valueAt('population', year)) * 100 }));
  return `${sectionHead('Population', `Who lives in Aldermere, where they live, and how the population has changed since 2015. Capital: ${COUNTRY.capital}. Land area: ${fmt(COUNTRY.areaKm2)} km².`)}
  <div class="kpis">${kpi('population')}${kpi('lifeExpectancy', { digits: 1 })}<div class="kpi"><div class="label">Population density</div><div class="value">${fmt(valueAt('population', year) / COUNTRY.areaKm2, 1)} <span class="unit">people / km²</span></div><div class="delta">across ${fmt(COUNTRY.areaKm2)} km²</div></div><div class="kpi"><div class="label">Median age</div><div class="value">41.6 <span class="unit">years</span></div><div class="delta">▲ 0.3 years vs ${year - 1}</div></div></div>
  <div class="grid2">
    <div class="card"><h3>Population over time</h3>${lineChart({ values: SERIES.population.values, labels: YEARS.map(String), format: (v) => fmt(v), title: 'Population' })}</div>
    <div class="card"><h3>Population by age, ${year} (thousands)</h3>${hbarChart({ items: ageItems, format: (v) => fmt(v) + 'k', title: 'Age structure' })}</div>
  </div>
  <div class="card"><h3>Population by region, ${year}</h3>
    ${sortableTable(
      [{ key: 'name', label: 'Region' }, { key: 'population', label: 'Population' }, { key: 'share', label: 'Share of Aldermere' }],
      regionRows,
      (r) => `<tr><td><a class="region-link" href="#/region/${r.id}">${r.name}</a> <span class="note">(${r.kind})</span></td><td>${fmt(r.population)}</td><td>${fmt(r.share, 1)}%</td></tr>`)}
    <p class="note">Click a column heading to sort. Click a region name for its full profile.</p></div>
  ${seriesTable(['population', 'lifeExpectancy'], 'Population and life expectancy, 2015–2025')}
  ${sourceNote('Population estimates and age structure, ANS Demographic Yearbook 2025.')}`;
}

function economyView() {
  return `${sectionHead('Economy', 'Output, prices, trade and public debt — how Aldermere earns, spends and owes. Money is in Aldermere crowns (ALC); 1 ALC ≈ 0.92 USD at the 2025 average rate.')}
  <div class="kpis">${kpi('gdp', { digits: 1 })}${kpi('gdpPerCapita')}${kpi('inflation', { digits: 1, goodWhenUp: false })}${kpi('publicDebt', { digits: 1, goodWhenUp: false })}</div>
  <div class="grid2">
    <div class="card"><h3>GDP (ALC bn)</h3>${barChart({ values: SERIES.gdp.values, labels: YEARS.map((y) => String(y).slice(2)), format: (v) => fmt(v, 1), title: 'GDP' })}</div>
    <div class="card"><h3>Consumer price inflation (%)</h3>${lineChart({ values: SERIES.inflation.values, labels: YEARS.map(String), color: '#d97706', format: (v) => fmt(v, 1) + '%', title: 'Inflation' })}</div>
  </div>
  <div class="grid2">
    <div class="card"><h3>Trade (ALC bn)</h3>${barChart({ values: SERIES.exports.values, labels: YEARS.map((y) => String(y).slice(2)), color: '#0d9488', format: (v) => fmt(v, 1), title: 'Exports' })}
      <p class="note">Exports ALC ${fmt(valueAt('exports', year), 1)}bn vs imports ALC ${fmt(valueAt('imports', year), 1)}bn in ${year} — a surplus of ALC ${fmt(valueAt('exports', year) - valueAt('imports', year), 1)}bn.</p></div>
    <div class="card"><h3>GDP per capita (ALC)</h3>${lineChart({ values: SERIES.gdpPerCapita.values, labels: YEARS.map(String), format: (v) => 'ALC ' + fmt(v), title: 'GDP per capita' })}
      <p class="note">Output per person rose from ALC ${fmt(SERIES.gdpPerCapita.values[0])} in 2015 to ALC ${fmt(valueAt('gdpPerCapita', year))} in ${year}.</p></div>
  </div>
  ${seriesTable(['gdp', 'gdpPerCapita', 'inflation', 'exports', 'imports', 'publicDebt'], 'Economy in figures, 2015–2025')}
  ${sourceNote('National accounts, CPI and trade statistics, ANS Economic Bulletin 2025.')}`;
}

function labourView() {
  const sectorItems = SECTORS.map((s) => ({ label: s.name, value: s.share }));
  return `${sectionHead('Labour', 'Jobs, unemployment and where people work. The Labour Force Survey covers everyone aged 15–74 living in Aldermere.')}
  <div class="kpis">${kpi('employment')}${kpi('unemployment', { digits: 1, goodWhenUp: false })}<div class="kpi"><div class="label">Employment rate (15–64)</div><div class="value">${fmt((valueAt('employment', year) / (valueAt('population', year) * 0.64)) * 100, 1)} <span class="unit">%</span></div><div class="delta">of the working-age population</div></div><div class="kpi"><div class="label">Median household income</div><div class="value">${fmt(valueAt('medianIncome', year))} <span class="unit">ALC / year</span></div><div class="delta">▲ ${fmt(Math.abs(changeSince('medianIncome', year, 1).abs))} vs ${year - 1}</div></div></div>
  <div class="grid2">
    <div class="card"><h3>Unemployment rate (%)</h3>${lineChart({ values: SERIES.unemployment.values, labels: YEARS.map(String), color: '#d97706', format: (v) => fmt(v, 1) + '%', title: 'Unemployment' })}
      <p class="note">Unemployment spiked to 7.9% in 2020 and has fallen every year since, to ${fmt(valueAt('unemployment', year), 1)}% in ${year} — the lowest in the series.</p></div>
    <div class="card">${donutChart({ items: sectorItems, title: `Jobs by sector, ${year}` })}
      <p class="note">Services employ ${fmt(SECTORS[0].share, 1)}% of workers (${fmt(SECTORS[0].jobs)} jobs); manufacturing is next at ${fmt(SECTORS[1].share, 1)}%.</p></div>
  </div>
  <div class="card"><h3>Unemployment by region, ${year}</h3>
    ${sortableTable(
      [{ key: 'name', label: 'Region' }, { key: 'unemployment', label: 'Unemployment (%)' }, { key: 'gdpPerCapita', label: 'GDP per capita (ALC)' }],
      REGIONS,
      (r) => `<tr><td><a class="region-link" href="#/region/${r.id}">${r.name}</a></td><td>${fmt(r.unemployment, 1)}%</td><td>${fmt(r.gdpPerCapita)}</td></tr>`)}
    <p class="note">The Isles have the highest unemployment (${fmt(REGIONS.find((r) => r.id === 'isles').unemployment, 1)}%); Kingsford the lowest (${fmt(REGIONS.find((r) => r.id === 'kingsford').unemployment, 1)}%).</p></div>
  ${seriesTable(['employment', 'unemployment', 'medianIncome'], 'Labour in figures, 2015–2025')}
  ${sourceNote('Labour Force Survey, October 2026, and earnings statistics, ANS.')}`;
}

function educationView() {
  return `${sectionHead('Education', 'Schooling, literacy and degrees — how Aldermere learns, from first class to university.')}
  <div class="kpis">${kpi('literacy', { digits: 1 })}${kpi('tertiary', { digits: 1 })}${kpi('schoolEnrolment', { digits: 1 })}</div>
  <div class="grid2">
    <div class="card"><h3>Adults with a tertiary degree (%)</h3>${lineChart({ values: SERIES.tertiary.values, labels: YEARS.map(String), color: '#7c3aed', format: (v) => fmt(v, 1) + '%', title: 'Tertiary attainment' })}</div>
    <div class="card"><h3>Secondary school enrolment (%)</h3>${lineChart({ values: SERIES.schoolEnrolment.values, labels: YEARS.map(String), color: '#0d9488', format: (v) => fmt(v, 1) + '%', title: 'Enrolment' })}</div>
  </div>
  <div class="card"><h3>Tertiary attainment by region, ${year}</h3>
    ${sortableTable(
      [{ key: 'name', label: 'Region' }, { key: 'tertiary', label: 'Tertiary degree (%)' }, { key: 'population', label: 'Population' }],
      REGIONS,
      (r) => `<tr><td><a class="region-link" href="#/region/${r.id}">${r.name}</a></td><td>${fmt(r.tertiary, 1)}%</td><td>${fmt(r.population)}</td></tr>`)}
    <p class="note">Kingsford leads at ${fmt(REGIONS.find((r) => r.id === 'kingsford').tertiary, 1)}%; the national figure is ${fmt(valueAt('tertiary', year), 1)}%.</p></div>
  ${seriesTable(['literacy', 'tertiary', 'schoolEnrolment'], 'Education in figures, 2015–2025')}
  ${sourceNote('Education statistics and census attainment tables, ANS Education Yearbook 2025.')}`;
}

function healthView() {
  return `${sectionHead('Health', 'How long people live, and the care available to them. Life expectancy is measured at birth, for both sexes combined.')}
  <div class="kpis">${kpi('lifeExpectancy', { digits: 1 })}${kpi('hospitalBeds', { digits: 1, goodWhenUp: false })}<div class="kpi"><div class="label">Doctors per 10,000 people</div><div class="value">34.6</div><div class="delta">▲ 0.4 vs ${year - 1}</div></div><div class="kpi"><div class="label">Health spending</div><div class="value">9.8 <span class="unit">% of GDP</span></div><div class="delta">▲ 0.2 pts vs ${year - 1}</div></div></div>
  <div class="grid2">
    <div class="card"><h3>Life expectancy at birth (years)</h3>${lineChart({ values: SERIES.lifeExpectancy.values, labels: YEARS.map(String), color: '#db2777', format: (v) => fmt(v, 1), title: 'Life expectancy' })}</div>
    <div class="card"><h3>Hospital beds per 10,000 people</h3>${barChart({ values: SERIES.hospitalBeds.values, labels: YEARS.map((y) => String(y).slice(2)), color: '#0d9488', format: (v) => fmt(v, 1), title: 'Hospital beds' })}</div>
  </div>
  <div class="card"><h3>Life expectancy by region, ${year}</h3>
    ${sortableTable(
      [{ key: 'name', label: 'Region' }, { key: 'lifeExpectancy', label: 'Life expectancy (years)' }, { key: 'unemployment', label: 'Unemployment (%)' }],
      REGIONS,
      (r) => `<tr><td><a class="region-link" href="#/region/${r.id}">${r.name}</a></td><td>${fmt(r.lifeExpectancy, 1)}</td><td>${fmt(r.unemployment, 1)}%</td></tr>`)}
    <p class="note">Kingsford lives longest (${fmt(REGIONS.find((r) => r.id === 'kingsford').lifeExpectancy, 1)} years); Southmoor shortest (${fmt(REGIONS.find((r) => r.id === 'southmoor').lifeExpectancy, 1)} years).</p></div>
  ${seriesTable(['lifeExpectancy', 'hospitalBeds'], 'Health in figures, 2015–2025')}
  ${sourceNote('Health in Figures 2025 and hospital capacity returns, ANS with the Ministry of Health.')}`;
}

function environmentView() {
  return `${sectionHead('Environment', 'Emissions, clean power and forests — the footprint of Aldermere on its own land, and how fast it is shrinking.')}
  <div class="kpis">${kpi('co2', { digits: 1, goodWhenUp: false })}${kpi('renewables', { digits: 1 })}${kpi('forest', { digits: 1 })}</div>
  <div class="grid2">
    <div class="card"><h3>Renewable share of electricity (%)</h3>${barChart({ values: SERIES.renewables.values, labels: YEARS.map((y) => String(y).slice(2)), color: '#0d9488', format: (v) => fmt(v, 1) + '%', title: 'Renewables' })}
      <p class="note">Renewables more than doubled since 2015, from ${fmt(SERIES.renewables.values[0], 1)}% to ${fmt(valueAt('renewables', year), 1)}% of electricity in ${year}.</p></div>
    <div class="card"><h3>CO2 emissions (Mt)</h3>${lineChart({ values: SERIES.co2.values, labels: YEARS.map(String), color: '#475569', format: (v) => fmt(v, 1) + ' Mt', title: 'CO2 emissions' })}
      <p class="note">Emissions fell ${fmt(changeSince('co2', year, 10).pct, 1)}% over the decade, from ${fmt(SERIES.co2.values[0], 1)} Mt in 2015 to ${fmt(valueAt('co2', year), 1)} Mt in ${year}.</p></div>
  </div>
  ${seriesTable(['co2', 'renewables', 'forest'], 'Environment in figures, 2015–2025')}
  ${sourceNote('Energy balance, emissions inventory and land-use survey, ANS Environment 2025.')}`;
}

function regionsView() {
  return `${sectionHead('Regions', 'Six regions, one country. Compare them side by side — click a heading to sort, click a region for its full profile.')}
  <div class="card"><h3>All regions, ${year}</h3>
    ${sortableTable(
      [{ key: 'name', label: 'Region' }, { key: 'population', label: 'Population' }, { key: 'gdpPerCapita', label: 'GDP per capita (ALC)' }, { key: 'unemployment', label: 'Unemployment (%)' }, { key: 'lifeExpectancy', label: 'Life expectancy' }, { key: 'tertiary', label: 'Tertiary (%)' }, { key: 'renewables', label: 'Renewables (%)' }],
      REGIONS,
      (r) => `<tr><td><a class="region-link" href="#/region/${r.id}">${r.name}</a> <span class="note">(${r.kind})</span></td><td>${fmt(r.population)}</td><td>${fmt(r.gdpPerCapita)}</td><td>${fmt(r.unemployment, 1)}%</td><td>${fmt(r.lifeExpectancy, 1)}</td><td>${fmt(r.tertiary, 1)}%</td><td>${fmt(r.renewables, 1)}%</td></tr>`)}
    <p class="note">Kingsford, the capital region, holds ${fmt((REGIONS[0].population / valueAt('population', year)) * 100, 1)}% of the population and the highest GDP per capita; the Isles lead on renewable electricity at ${fmt(REGIONS.find((r) => r.id === 'isles').renewables, 1)}%.</p></div>
  <div class="card"><h3>Population by region, ${year}</h3>${hbarChart({ items: REGIONS.map((r) => ({ label: r.name, value: r.population })), format: (v) => fmt(v), title: 'Regional population' })}</div>
  ${sourceNote('Regional accounts and population estimates, ANS Regional Yearbook 2025.')}`;
}

function regionView(id) {
  const r = REGIONS.find((x) => x.id === id);
  if (!r) return `<h1>Region not found</h1><p>No region with that name. <a href="#/regions">See all regions →</a></p>`;
  const share = (r.population / valueAt('population', year)) * 100;
  return `<h1>${r.name}</h1><p class="lede">${r.kind} of Aldermere · ${fmt(r.population)} people (${fmt(share, 1)}% of the country) · figures for ${year}.</p>
  <div class="toolbar">${yearPicker()}</div>
  <div class="kpis">
    <div class="kpi"><div class="label">Population</div><div class="value">${fmt(r.population)}</div><div class="delta">${fmt(share, 1)}% of Aldermere</div></div>
    <div class="kpi"><div class="label">GDP per capita</div><div class="value">${fmt(r.gdpPerCapita)} <span class="unit">ALC</span></div><div class="delta">National: ${fmt(valueAt('gdpPerCapita', year))} ALC</div></div>
    <div class="kpi"><div class="label">Unemployment</div><div class="value">${fmt(r.unemployment, 1)} <span class="unit">%</span></div><div class="delta">National: ${fmt(valueAt('unemployment', year), 1)}%</div></div>
    <div class="kpi"><div class="label">Life expectancy</div><div class="value">${fmt(r.lifeExpectancy, 1)} <span class="unit">years</span></div><div class="delta">National: ${fmt(valueAt('lifeExpectancy', year), 1)} years</div></div>
  </div>
  <div class="grid2">
    <div class="card"><h3>${r.name} at a glance</h3>
      <p><strong>Tertiary degrees:</strong> ${fmt(r.tertiary, 1)}% of adults (national ${fmt(valueAt('tertiary', year), 1)}%).</p>
      <p><strong>Renewable electricity:</strong> ${fmt(r.renewables, 1)}% (national ${fmt(valueAt('renewables', year), 1)}%).</p>
      <p>Compared with the country as a whole, ${r.name} ${r.gdpPerCapita >= valueAt('gdpPerCapita', year) ? 'earns above the national average' : 'earns below the national average'} and ${r.unemployment <= valueAt('unemployment', year) ? 'has lower unemployment than the national rate' : 'has higher unemployment than the national rate'}.</p>
      <p><a href="#/regions">← Back to all regions</a> · <a href="#/population">Population →</a> · <a href="#/labour">Labour →</a></p></div>
    <div class="card"><h3>How ${r.name} compares</h3>${hbarChart({ items: REGIONS.map((x) => ({ label: x.name, value: x.gdpPerCapita, color: x.id === r.id ? '#d97706' : '#1d4ed8' })), format: (v) => 'ALC ' + fmt(v), title: 'GDP per capita by region' })}
      <p class="note">${r.name} is highlighted.</p></div>
  </div>
  ${sourceNote('Regional accounts and population estimates, ANS Regional Yearbook 2025.')}`;
}

function dataView() {
  const rows = INDICATORS.map((ind) => {
    const v = valueAt(ind.key, year);
    const ch = changeSince(ind.key, year, 1);
    return { ...ind, v, ch, text: `${ind.name} ${ind.section}`.toLowerCase() };
  });
  return `${sectionHead('Data explorer', 'Every headline indicator in one table. Type to filter, change the year, sort any column, or download the whole table as a CSV file.')}
  <div class="toolbar">${yearPicker()}
    <label for="filter">Filter</label><input type="search" id="filter" placeholder="e.g. unemployment, GDP, health…" aria-label="Filter indicators">
    <button id="download">Download CSV</button></div>
  <div class="card"><h3>All indicators, ${year}</h3><div id="data-table"></div>
  <p class="note" id="data-count"></p></div>
  <p class="stat-note"><strong>About the data:</strong> This site ships a demonstration dataset for the fictional Republic of Aldermere, compiled by its National Statistics Office for the 2025 Statistical Yearbook. Every figure is internally consistent across pages and years, and the site works fully offline — no network request is made at any point.</p>`;
}

function renderDataTable() {
  const q = (document.getElementById('filter')?.value || '').trim().toLowerCase();
  const rows = INDICATORS.map((ind) => ({ ...ind, v: valueAt(ind.key, year), ch: changeSince(ind.key, year, 1) }))
    .filter((r) => !q || `${r.name} ${r.section}`.toLowerCase().includes(q));
  const host = document.getElementById('data-table');
  if (!host) return;
  host.innerHTML = sortableTable(
    [{ key: 'name', label: 'Indicator' }, { key: 'section', label: 'Section' }, { key: 'v', label: `Value (${year})` }, { key: 'chg', label: 'Change vs last year' }],
    rows.map((r) => ({ ...r, chg: r.ch ? r.ch.pct : 0 })),
    (r) => `<tr><td><a href="${r.href}">${r.name}</a></td><td>${r.section}</td><td>${fmt(r.v, Math.abs(r.v) < 100 ? 1 : 0)} ${SERIES[r.key].unit}</td><td>${r.ch ? `${r.ch.abs > 0 ? '+' : ''}${fmt(r.ch.abs, 1)} (${fmt(r.ch.pct, 1)}%)` : '—'}</td></tr>`);
  document.getElementById('data-count').textContent = `${rows.length} of ${INDICATORS.length} indicators shown.`;
  bindSort();
}

function downloadCSV() {
  const head = 'indicator,section,year,value,unit\n';
  const lines = INDICATORS.map((ind) => {
    const v = valueAt(ind.key, year);
    return `"${ind.name}","${ind.section}",${year},${v},"${SERIES[ind.key].unit}"`;
  });
  const blob = new Blob([head + lines.join('\n') + '\n'], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `aldermere-indicators-${year}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------- search ----------
function bindSearch() {
  const input = document.getElementById('q');
  const box = document.getElementById('search-results');
  if (!input || !box) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { box.innerHTML = ''; box.hidden = true; return; }
    const hits = INDICATORS.filter((i) => `${i.name} ${i.section}`.toLowerCase().includes(q)).slice(0, 8);
    box.innerHTML = hits.length
      ? hits.map((i) => `<a href="${i.href}">${i.name}<span class="tag">${i.section}</span></a>`).join('')
      : `<div class="empty">No indicator matches “${input.value.trim()}”.</div>`;
    box.hidden = false;
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { box.hidden = true; } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.searchbox')) box.hidden = true; });
  box.addEventListener('click', () => { box.hidden = true; input.value = ''; });
}

// ---------- router ----------
function render() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/').filter(Boolean);
  let html = '';
  let active = '#/';
  if (parts.length === 0) html = homeView();
  else if (parts[0] === 'population') { html = populationView(); active = '#/population'; }
  else if (parts[0] === 'economy') { html = economyView(); active = '#/economy'; }
  else if (parts[0] === 'labour') { html = labourView(); active = '#/labour'; }
  else if (parts[0] === 'education') { html = educationView(); active = '#/education'; }
  else if (parts[0] === 'health') { html = healthView(); active = '#/health'; }
  else if (parts[0] === 'environment') { html = environmentView(); active = '#/environment'; }
  else if (parts[0] === 'regions') { html = regionsView(); active = '#/regions'; }
  else if (parts[0] === 'region' && parts[1]) { html = regionView(parts[1]); active = '#/regions'; }
  else if (parts[0] === 'data') { html = dataView(); active = '#/data'; }
  else html = `<h1>Page not found</h1><p>That page does not exist on this site. <a href="#/">Back to the home page →</a></p>`;

  document.querySelectorAll('nav.mainnav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === active));
  app.innerHTML = html;
  bindYear();
  bindSort();
  if (parts[0] === 'data') {
    renderDataTable();
    const f = document.getElementById('filter');
    f.addEventListener('input', renderDataTable);
    document.getElementById('download').addEventListener('click', downloadCSV);
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => { sortState = { key: null, dir: 1 }; render(); });
bindSearch();
render();
