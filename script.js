const $ = s => document.querySelector(s);
const F = (x, d) => { if (!isFinite(x)) return '—'; const a = Math.abs(x); if (a !== 0 && (a >= 1e9 || a < 1e-4)) return x.toExponential(3).replace('.', ','); return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d ?? (a >= 1000 ? 0 : a >= 100 ? 1 : a >= 1 ? 2 : a >= .01 ? 3 : 5) }).format(x) };
const UQ = [['m³/h', 1], ['l/s', 3.6], ['l/min', .06]], UP = [['kW', 1], ['W', .001], ['MW', 1e3]], UD = [['bar', 1], ['kPa', .01], ['mbar', .001], ['mCE', .0980665]];
const FL = { eau: ['Eau', 998, 4.186], meg: ['Eau glycolée éthylène 30 %', 1035, 3.67], pg: ['Eau glycolée propylène 30 %', 1024, 3.80] };
const flO = Object.entries(FL).map(([k, a]) => [k, a[0]]);
const KVS = [.16, .25, .4, .63, 1, 1.6, 2.5, 4, 6.3, 10, 16, 25, 40, 63, 100, 160, 250, 400];
const GAZ = [['R-410A', 2088], ['R-32', 675], ['R-134a', 1430], ['R-407C', 1774], ['R-404A', 3922], ['R-454B', 466], ['R-513A', 631], ['R-290 (propane)', 3], ['R-744 (CO₂)', 1], ['R-1234yf', 4], ['R-1234ze(E)', 7], ['R-717 (ammoniac)', 0]];
const CONV = {
    puissance: { l: 'Puissance', u: [['W', 1], ['kW', 1e3], ['MW', 1e6], ['kcal/h', 1.163], ['BTU/h', .29307107], ['TR (frigorie)', 3516.85], ['ch', 735.4988]] },
    debit: { l: 'Débit volumique', u: [['m³/h', 1], ['m³/s', 3600], ['l/s', 3.6], ['l/min', .06], ['l/h', .001], ['CFM', 1.69901082], ['GPM (US)', .22712471]] },
    pression: { l: 'Pression', u: [['Pa', 1], ['kPa', 1e3], ['bar', 1e5], ['mbar', 100], ['mCE', 9806.65], ['mmCE', 9.80665], ['psi', 6894.757], ['mmHg', 133.3224], ['atm', 101325]] },
    temperature: { l: 'Température', temp: 1, u: [['°C'], ['K'], ['°F']] },
    longueur: { l: 'Longueur', u: [['mm', .001], ['cm', .01], ['m', 1], ['km', 1e3], ['in', .0254], ['ft', .3048]] },
    surface: { l: 'Surface', u: [['mm²', 1e-6], ['cm²', 1e-4], ['m²', 1], ['in²', 6.4516e-4], ['ft²', .09290304]] },
    volume: { l: 'Volume', u: [['l', .001], ['m³', 1], ['gal (US)', .003785412], ['ft³', .0283168466]] },
    vitesse: { l: 'Vitesse', u: [['m/s', 1], ['km/h', 1 / 3.6], ['ft/min', .00508], ['mph', .44704]] },
    energie: { l: 'Énergie', u: [['J', 1], ['kJ', 1e3], ['MJ', 1e6], ['kWh', 3.6e6], ['kcal', 4186.8], ['BTU', 1055.056]] },
    masse: { l: 'Masse', u: [['g', .001], ['kg', 1], ['t', 1e3], ['lb', .45359237]] },
    coefficient: { l: 'Coefficient de débit', u: [['Kv', 1], ['Cv (US)', .865]] }
};
const T = {
    puissance: {
        n: 'Puissance hydraulique', s: 'ΔT et débit', f: [
            { k: 'fl', l: 'Fluide', o: flO, d: 'eau' },
            { k: 'q', l: 'Débit', u: UQ, d: 10 },
            { k: 'dt', l: 'ΔT (départ − retour)', un: 'K', d: 10 }],
        c: v => { const [, r, c] = FL[v.fl], P = r * v.q / 3600 * c * v.dt; return { res: [['Puissance', P, 'kW', 1], ['soit', P * 859.85, 'kcal/h'], ['soit', P * 3412.14, 'BTU/h']], note: 'P = ρ · Q · cp · ΔT, propriétés à 20 °C.' } }
    },
    debit: {
        n: 'Débit hydraulique', s: 'à partir de la puissance', f: [
            { k: 'fl', l: 'Fluide', o: flO, d: 'eau' },
            { k: 'p', l: 'Puissance', u: UP, d: 50 },
            { k: 'dt', l: 'ΔT (départ − retour)', un: 'K', d: 10 }],
        c: v => { if (!(v.dt > 0)) return { err: 'Le ΔT doit être positif.' }; const [, r, c] = FL[v.fl], Q = v.p * 3600 / (r * c * v.dt); return { res: [['Débit', Q, 'm³/h', 1], ['soit', Q / 3.6, 'l/s'], ['soit', Q / .06, 'l/min']], note: 'Q = P / (ρ · cp · ΔT).' } }
    },
    air: {
        n: 'Débit d’air', s: 'section et vitesse', f: [
            { k: 'm', l: 'Calculer', o: [['Q', 'Le débit (section + vitesse)'], ['V', 'La vitesse (section + débit)']], d: 'Q' },
            { k: 'sh', l: 'Forme de la section', o: [['r', 'Rectangulaire'], ['c', 'Circulaire']], d: 'r' },
            { k: 'a', l: 'Largeur', un: 'mm', d: 400, w: v => v.sh == 'r' },
            { k: 'b', l: 'Hauteur', un: 'mm', d: 300, w: v => v.sh == 'r' },
            { k: 'd', l: 'Diamètre', un: 'mm', d: 315, w: v => v.sh == 'c' },
            { k: 'v', l: 'Vitesse', un: 'm/s', d: 4, w: v => v.m == 'Q' },
            { k: 'q', l: 'Débit', u: UQ, d: 1000, w: v => v.m == 'V' }],
        c: v => { const S = v.sh == 'r' ? v.a * v.b / 1e6 : Math.PI / 4 * v.d * v.d / 1e6; if (!(S > 0)) return { err: 'La section doit être positive.' }; if (v.m == 'Q') { const Q = S * v.v * 3600; return { res: [['Débit', Q, 'm³/h', 1], ['soit', Q / 3.6, 'l/s'], ['soit', Q / 3600, 'm³/s'], ['Section', S, 'm²']] } } const u = v.q / 3600 / S; return { res: [['Vitesse', u, 'm/s', 1], ['soit', u * 3.6, 'km/h'], ['Section', S, 'm²']] } }
    },
    charge: {
        n: 'Perte de charge', s: 'réseau hydraulique', f: [
            { k: 'q', l: 'Débit d’eau', u: UQ, d: 12 },
            { k: 'd', l: 'Diamètre intérieur', un: 'mm', d: 53 },
            { k: 'l', l: 'Longueur droite', un: 'm', d: 100 },
            { k: 'mat', l: 'Matériau (rugosité)', o: [['0.045', 'Acier (0,045 mm)'], ['0.0015', 'Cuivre, inox (0,0015 mm)'], ['0.007', 'PER, PEHD (0,007 mm)'], ['0.15', 'Fonte (0,15 mm)']], d: '0.045' },
            { k: 'z', l: 'Singularités Σζ', un: '', d: 3 },
            { k: 't', l: 'Température de l’eau', un: '°C', d: 20 }],
        c: v => { const D = v.d / 1e3; if (!(v.q > 0 && D > 0)) return { err: 'Débit et diamètre doivent être positifs.' }; const A = Math.PI * D * D / 4, u = v.q / 3600 / A, mu = .00178 / (1 + .0337 * v.t + .000221 * v.t * v.t), Re = 1000 * u * D / mu, e = parseFloat(v.mat) / 1e3, lam = Re < 2300 ? 64 / Re : .25 / Math.pow(Math.log10(e / (3.7 * D) + 5.74 / Math.pow(Re, .9)), 2), pd = 500 * u * u, lin = lam / D * pd, tot = lin * v.l + v.z * pd; return { res: [['Perte de charge totale', tot / 1e3, 'kPa', 1], ['soit', tot / 1e5, 'bar'], ['soit', tot / 9806.65, 'mCE'], ['Vitesse', u, 'm/s'], ['Nombre de Reynolds', Re, ''], ['Coefficient λ', lam, ''], ['Perte linéique', lin, 'Pa/m']], note: 'Darcy-Weisbach, λ de Swamee-Jain (laminaire : 64/Re).' + (u > 2 ? ' Vitesse supérieure à 2 m/s : bruit et érosion possibles.' : '') } }
    },
    vanne: {
        n: 'Sélection de vanne', s: 'Kvs, débit et Δp', f: [
            { k: 'm', l: 'Calculer', o: [['kv', 'Le Kv requis'], ['dp', 'La perte de charge Δp'], ['q', 'Le débit']], d: 'kv' },
            { k: 'fl', l: 'Fluide', o: flO, d: 'eau' },
            { k: 'q', l: 'Débit', u: UQ, d: 5, w: v => v.m != 'q' },
            { k: 'dp', l: 'Δp disponible', u: UD, d: .5, w: v => v.m != 'dp' },
            { k: 'kv', l: 'Kv de la vanne', un: 'm³/h', d: 6.3, w: v => v.m != 'kv' }],
        c: v => { const rr = FL[v.fl][1] / 998; if (v.m == 'kv') { if (!(v.dp > 0)) return { err: 'Le Δp doit être positif.' }; const kv = v.q * Math.sqrt(rr / v.dp), ks = KVS.find(x => x >= kv); return { res: [['Kv requis', kv, 'm³/h', 1], ['Kvs normalisé suivant', ks ?? NaN, 'm³/h'], ['Cv équivalent', kv * 1.156, ''], ['Δp avec ce Kvs', ks ? rr * Math.pow(v.q / ks, 2) : NaN, 'bar']], note: 'Kv = Q · √(ρr / Δp). Série de Kvs courante.' } } if (!(v.kv > 0)) return { err: 'Le Kv doit être positif.' }; if (v.m == 'dp') { const dp = rr * Math.pow(v.q / v.kv, 2); return { res: [['Δp', dp, 'bar', 1], ['soit', dp * 100, 'kPa'], ['soit', dp / .0980665, 'mCE']] } } const Q = v.kv * Math.sqrt(v.dp / rr); return { res: [['Débit', Q, 'm³/h', 1], ['soit', Q / 3.6, 'l/s']] } }
    },
    fluide: {
        n: 'Charge de fluide', s: 'équivalent CO₂', f: [
            { k: 'fl', l: 'Fluide frigorigène', o: GAZ.map((g, i) => [i, g[0] + ' · PRP ' + g[1]]).concat([['x', 'Autre (PRP à saisir)']]), d: 0 },
            { k: 'prp', l: 'PRP (GWP)', un: '', d: 2088, w: v => v.fl == 'x' },
            { k: 'm', l: 'Charge', u: [['kg', 1], ['g', .001]], d: 4 }],
        c: v => { const p = v.fl == 'x' ? v.prp : GAZ[+v.fl][1]; return { res: [['Équivalent CO₂', v.m * p / 1e3, 't éq. CO₂', 1], ['soit', v.m * p, 'kg éq. CO₂'], ['PRP utilisé', p, '']], note: 'Charge × PRP / 1 000. Valeurs de PRP indicatives : à vérifier sur la fiche du fluide.' } }
    },
    loi: {
        n: 'Loi d’eau', s: 'point de fonctionnement', f: [
            { k: 'tb', l: 'Température extérieure de base', un: '°C', d: -7, neg: 1 },
            { k: 'dmax', l: 'Départ à la température de base', un: '°C', d: 55, neg: 1 },
            { k: 'ta', l: 'Température extérieure d’arrêt du chauffage', un: '°C', d: 18, neg: 1 },
            { k: 'dmin', l: 'Départ minimal', un: '°C', d: 25, neg: 1 },
            { k: 'te', l: 'Température extérieure actuelle', un: '°C', d: 5, neg: 1 }],
        c: v => { if (!(v.ta > v.tb) || !(v.dmax > v.dmin)) return { err: 'L’arrêt doit être plus chaud que la base, et le départ maximal supérieur au minimal.' }; const x = Math.min(Math.max(v.te, v.tb), v.ta), T = v.dmax - (x - v.tb) * (v.dmax - v.dmin) / (v.ta - v.tb), x0 = v.tb - 5, x1 = v.ta + 5, y0 = v.dmin - 5, y1 = v.dmax + 5, X = t => 30 + (t - x0) / (x1 - x0) * 270, Y = y => 160 - (y - y0) / (y1 - y0) * 140, tc = Math.min(Math.max(v.te, x0), x1); const pts = [[x0, v.dmax], [v.tb, v.dmax], [v.ta, v.dmin], [x1, v.dmin]].map(p => X(p[0]) + ',' + Y(p[1])).join(' '); const svg = `<svg viewBox="0 0 320 190" role="img" aria-label="Courbe de la loi d’eau"><line x1="30" y1="160" x2="300" y2="160" stroke="var(--field)"/><line x1="30" y1="20" x2="30" y2="160" stroke="var(--field)"/><polyline points="${pts}" fill="none" stroke="var(--ink)" stroke-width="2.5"/><line x1="${X(tc)}" y1="${Y(T)}" x2="${X(tc)}" y2="160" stroke="var(--field)" stroke-dasharray="4 3"/><circle cx="${X(tc)}" cy="${Y(T)}" r="6" fill="var(--ink)"/><text x="30" y="178">T ext. ${F(x0, 0)} °C</text><text x="300" y="178" text-anchor="end">${F(x1, 0)} °C</text><text x="34" y="30">${F(v.dmax, 0)} °C</text><text x="34" y="154">${F(v.dmin, 0)} °C</text></svg>`; return { res: [['Température de départ', T, '°C', 1], ['Pente', (v.dmax - v.dmin) / (v.ta - v.tb), 'K/K']], html: svg, note: 'Loi linéaire bornée : hors des points de base et d’arrêt, le départ reste à son maximum ou à son minimum.' } }
    },
    rosee: {
        n: 'Point de rosée', s: 'psychrométrie', f: [
            { k: 't', l: 'Température de l’air', un: '°C', d: 21, neg: 1 },
            { k: 'hr', l: 'Humidité relative', un: '%', d: 55 },
            { k: 'p', l: 'Pression atmosphérique', un: 'hPa', d: 1013.25 }],
        c: v => { if (!(v.hr > 0 && v.hr <= 100)) return { err: 'L’humidité relative doit être comprise entre 0 et 100 %.' }; const g = 17.62 * v.t / (243.12 + v.t), ps = 6.112 * Math.exp(g), pv = ps * v.hr / 100; if (pv >= v.p) return { err: 'Pression de vapeur supérieure à la pression totale.' }; const a = Math.log(v.hr / 100) + g, td = 243.12 * a / (17.62 - a), w = .622 * pv / (v.p - pv) * 1e3, h = 1.006 * v.t + w / 1e3 * (2501 + 1.86 * v.t); return { res: [['Point de rosée', td, '°C', 1], ['Humidité absolue', w, 'g/kg air sec'], ['Humidité volumique', pv * 100 / (461.5 * (v.t + 273.15)) * 1e3, 'g/m³'], ['Enthalpie', h, 'kJ/kg'], ['Pression de vapeur', pv, 'hPa']], note: 'Formule de Magnus, valable de −45 à +60 °C.' } }
    },
    conversion: {
        n: 'Conversion d’unités', s: 'puissance, débit, pression…', f: [
            { k: 'cat', l: 'Grandeur', o: Object.keys(CONV).map(k => [k, CONV[k].l]), d: 'puissance' },
            { k: 'val', l: 'Valeur', un: '', d: 1, neg: 1 },
            { k: 'from', l: 'Unité de départ', o: s => CONV[s.cat].u.map(x => [x[0], x[0]]), d: '' }],
        c: v => { const C = CONV[v.cat], fr = C.u.find(x => x[0] == v.from) || C.u[0]; let out; if (C.temp) { const c = fr[0] == '°C' ? v.val : fr[0] == 'K' ? v.val - 273.15 : (v.val - 32) * 5 / 9; out = [['°C', c], ['K', c + 273.15], ['°F', c * 9 / 5 + 32]] } else { const b = v.val * fr[1]; out = C.u.map(x => [x[0], b / x[1]]) } return { res: out.filter(x => x[0] != fr[0]).map(x => ['=', x[1], x[0]]), note: F(v.val) + ' ' + fr[0] + ' équivaut à :' } }
    }
};
const ORDER = Object.keys(T), ST = {}; let cur, LAST = '';
const st = id => ST[id] ??= (() => { const v = {}, u = {}; T[id].f.forEach(f => { v[f.k] = f.d; u[f.k] = 0 }); return { v, u } })();
function vals(id) { const s = st(id), o = {}, bad = []; T[id].f.forEach(f => { const raw = s.v[f.k]; if (f.o) { o[f.k] = raw; return } if (f.w && !f.w(s.v)) { o[f.k] = NaN; return } let x = parseFloat(String(raw).replace(',', '.')); if (f.u) x *= f.u[s.u[f.k]][1]; if (!isFinite(x)) bad.push(f.l); o[f.k] = x }); return { o, bad } }
function calc() { const { o, bad } = vals(cur); let h = '', bar = ''; LAST = ''; if (bad.length) h = '<p class="note">Renseignez : ' + bad.join(', ') + '.</p>'; else { const r = T[cur].c(o); if (r.err) h = '<p class="note">' + r.err + '</p>'; else { h = (r.note && cur == 'conversion' ? '<p class="note" style="margin:0 0 6px">' + r.note + '</p>' : '') + r.res.map(([l, x, u, b]) => '<div class="r' + (b ? ' big' : '') + '"><span class="lab">' + l + '</span><span class="num">' + F(x) + '</span><span class="un">' + u + '</span></div>').join('') + (r.html || '') + (r.note && cur != 'conversion' ? '<p class="note">' + r.note + '</p>' : ''); LAST = r.res.map(x => x[0] + ' ' + F(x[1]) + ' ' + x[2]).join('\n'); const f0 = r.res[0]; bar = '<span>' + (cur == 'conversion' ? T[cur].n : f0[0]) + '</span><b>' + F(f0[1]) + '</b><span>' + f0[2] + '</span>' } } $('#res').innerHTML = h; $('#bar').innerHTML = bar }
function draw() {
    const t = T[cur], s = st(cur); $('#ptitle').textContent = t.n; $('#psub').textContent = t.s;
    $('#form').innerHTML = t.f.filter(f => !f.w || f.w(s.v)).map(f => { let c; if (f.o) { const ops = typeof f.o == 'function' ? f.o(s.v) : f.o; c = `<select id="f_${f.k}" data-k="${f.k}">${ops.map(([a, b]) => `<option value="${a}"${String(a) == String(s.v[f.k]) ? ' selected' : ''}>${b}</option>`).join('')}</select>` } else { c = `<input id="f_${f.k}" data-k="${f.k}"${f.neg ? '' : ' inputmode="decimal"'} autocomplete="off" value="${String(s.v[f.k]).replace('.', ',')}">` + (f.u ? `<select data-u="${f.k}" aria-label="Unité">${f.u.map((x, i) => `<option value="${i}"${i == s.u[f.k] ? ' selected' : ''}>${x[0]}</option>`).join('')}</select>` : f.un ? `<span class="un">${f.un}</span>` : '') } return `<div class="fld"><label for="f_${f.k}">${f.l}</label><div class="row">${c}</div></div>` }).join('');
    document.querySelectorAll('.card').forEach(a => a.setAttribute('aria-current', a.dataset.id == cur)); calc()
}
$('#form').addEventListener('input', e => { const t = e.target; if (t.tagName == 'INPUT' && t.dataset.k) { st(cur).v[t.dataset.k] = t.value; calc() } });
$('#form').addEventListener('change', e => { const t = e.target, s = st(cur); if (t.dataset.u) { s.u[t.dataset.u] = +t.value; calc() } else if (t.tagName == 'SELECT') { s.v[t.dataset.k] = t.value; if (cur == 'conversion' && t.dataset.k == 'cat') s.v.from = ''; draw() } });
$('#nav').innerHTML = ORDER.map((id, i) => `<a class="card" href="#${id}" data-id="${id}"><b>${T[id].n}</b><span class="d">${T[id].s}</span></a>`).join('');
function go(first) { const h = location.hash.slice(1); cur = T[h] ? h : 'puissance'; draw(); if (!first) $('#panel').scrollIntoView({ behavior: 'smooth', block: 'start' }) }
addEventListener('hashchange', () => go());
$('#form').addEventListener('focusin', e => { if (e.target.tagName == 'INPUT') e.target.select() });
$('#rst').onclick = () => { delete ST[cur]; draw() };
$('#cp').onclick = () => { const b = $('#cp'); try { navigator.clipboard.writeText(T[cur].n + '\n' + LAST).then(() => { b.textContent = 'Copié'; setTimeout(() => b.textContent = 'Copier les résultats', 1500) }).catch(() => { }) } catch (e) { } };
const R = document.documentElement; try { const s = localStorage.getItem('th'); if (s) R.dataset.theme = s } catch (e) { }
$('#th').onclick = () => { const dk = R.dataset.theme ? R.dataset.theme == 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; R.dataset.theme = dk ? 'light' : 'dark'; try { localStorage.setItem('th', R.dataset.theme) } catch (e) { } };
go(1);
