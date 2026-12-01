import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LEGACY_DIR = path.join(ROOT, 'frontend', 'assets', 'js', 'legacy-modules');

function createBrowserSandbox() {
  const store = new Map();
  const events = [];
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); }
  };

  class FakeCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    TextEncoder,
    TextDecoder,
    URL,
    FormData,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    crypto: webcrypto,
    localStorage,
    CustomEvent: FakeCustomEvent,
    dispatchEvent: (ev) => { events.push(ev); return true; },
    _events: events
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const orderedFiles = [
    'api.js',
    'auth.js',
    'telemetry.js',
    'occupancy.js',
    'qr-validation.js',
    'route-planner.js',
    'voice.js',
    'ai-assist.js'
  ];

  for (const file of orderedFiles) {
    const code = fs.readFileSync(path.join(LEGACY_DIR, file), 'utf8');
    vm.runInContext(code, sandbox, { filename: file });
  }

  return sandbox;
}

test('frontend/index.html referencia todos los módulos legacy existentes', () => {
  const html = fs.readFileSync(path.join(ROOT, 'frontend', 'index.html'), 'utf8');
  const expected = [
    './assets/js/legacy-modules/api.js',
    './assets/js/legacy-modules/auth.js',
    './assets/js/legacy-modules/telemetry.js',
    './assets/js/legacy-modules/occupancy.js',
    './assets/js/legacy-modules/qr-validation.js',
    './assets/js/legacy-modules/route-planner.js',
    './assets/js/legacy-modules/voice.js',
    './assets/js/legacy-modules/ai-assist.js'
  ];
  for (const src of expected) {
    assert.ok(html.includes(`src="${src}"`), `Falta referencia a ${src} en index.html`);
    const abs = path.join(ROOT, 'frontend', src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(abs), `No existe el archivo ${abs}`);
  }
});

test('F-03 api.js configura baseUrl y soporta fallback local-cache/offline-demo', async () => {
  const sb = createBrowserSandbox();
  const { api } = sb.MoviLegacy;
  api.configure({ baseUrl: '' });
  const routes = await api.fetchRoutesByBbox([-67, 10.3, -66.7, 10.5]);
  assert.equal(routes.source, 'local-cache');
  const orch = await api.dispatchOrchestratorTask({ type: 'ping' });
  assert.equal(orch.status, 'offline-demo');
  api.configure({ baseUrl: 'https://api.movi.local/' });
  assert.equal(api.buildUrl('/api/routes'), 'https://api.movi.local/api/routes');
});

test('F-01 auth.js registra, autentica con PBKDF2 local y rechaza contraseña inválida', async () => {
  const sb = createBrowserSandbox();
  const { auth } = sb.MoviLegacy;

  const reg = await auth.registerWithEmail({
    cedula: '28.123.456',
    nombres: 'Ana',
    apellidos: 'Pérez',
    correo: 'ana@unc.edu.ve',
    password: 'Password123',
    rol: 'estudiante'
  });
  assert.equal(reg.ok, true);
  assert.equal(reg.user.cedula, '28123456');
  assert.equal(auth.getSession().correo, 'ana@unc.edu.ve');

  const badLogin = await auth.loginWithEmail('ana@unc.edu.ve', 'WrongPass99');
  assert.equal(badLogin.ok, false);

  const okLogin = await auth.loginWithEmail('ANA@UNC.EDU.VE', 'Password123', ['estudiante']);
  assert.equal(okLogin.ok, true);
  assert.equal(okLogin.user.nombres, 'Ana');

  const wrongRole = await auth.loginWithEmail('ana@unc.edu.ve', 'Password123', ['admin']);
  assert.equal(wrongRole.ok, false);

  await auth.logout();
  assert.equal(auth.getSession(), null);
});

test('F-04 telemetry.js decodifica paquetes BLE BUS_GPS de 15 bytes con CRC-8 Dallas y gestiona cola', async () => {
  const sb = createBrowserSandbox();
  const { telemetry } = sb.MoviLegacy;

  const buf = new ArrayBuffer(15);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  view.setUint8(0, 2); // ALTA PRECISIÓN
  view.setInt32(1, Math.round(10.3992 * 1e7), true);
  view.setInt32(5, Math.round(-66.9745 * 1e7), true);
  view.setUint16(9, 255, true); // 25.5 km/h
  view.setUint16(11, 1800, true); // 180.0 deg
  view.setUint8(13, 7);
  bytes[14] = telemetry.crc8Dallas(bytes.subarray(0, 14));

  const decoded = telemetry.decodeBusGpsPacket(bytes);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.tieneFix, true);
  assert.equal(decoded.estado, 'ALTA PRECISIÓN');
  assert.ok(Math.abs(decoded.lat - 10.3992) < 1e-6);
  assert.ok(Math.abs(decoded.lon - (-66.9745)) < 1e-6);
  assert.equal(decoded.speedKmh, 25.5);
  assert.equal(decoded.seq, 7);

  // Paquete con CRC alterado
  const bad = new Uint8Array(bytes);
  bad[14] ^= 0xff;
  const badRes = telemetry.decodeBusGpsPacket(bad);
  assert.equal(badRes.ok, false);
  assert.equal(badRes.error, 'crc');

  telemetry.pushLivePosition('U-01', { lat: decoded.lat, lon: decoded.lon, speedKmh: decoded.speedKmh });
  assert.equal(telemetry.getLiveUnits().length, 1);
  const flushed = await telemetry.flushBatch('');
  assert.equal(flushed.flushed, 1);
  assert.equal(flushed.mode, 'local-demo');
});

test('F-06 occupancy.js maneja abordaje, solicitud de parada, geofencing >=4s y undo de bajada', () => {
  const sb = createBrowserSandbox();
  const { occupancy } = sb.MoviLegacy;
  const store = occupancy.createOccupancyStore();

  store.registerUnit({ unidad_id: 'U-01', capacidad_total: 2, cupo_prioritario: 1 });
  store.registerStop({ parada_id: 'P-1', ruta_id: 'R-1', nombre: 'Altamira', lat: 10.4963, lng: -66.8490, es_terminal: false });

  const b1 = store.abordar({ unidad_id: 'U-01', ruta_id: 'R-1', pasajero_id: 'P1', perfil_tarifario: 'ESTUDIANTE' });
  const b2 = store.abordar({ unidad_id: 'U-01', ruta_id: 'R-1', pasajero_id: 'P2', perfil_tarifario: 'GENERAL' });
  assert.equal(b2.snapshot.estado_publico, 'UNIDAD_LLENA');
  assert.equal(b2.snapshot.cupos_prioritarios_ocupados, 1);

  store.solicitarParada({ viaje_activo_id: b1.trip.id, unidad_id: 'U-01', parada_destino_id: 'P-1' });
  const t0 = 100000;
  const r1 = store.procesarTelemetria('U-01', { lat: 10.4963, lng: -66.8490, velocidad_kmh: 0, timestampMs: t0 });
  assert.equal(r1.confirmedIds.length, 0);
  const r2 = store.procesarTelemetria('U-01', { lat: 10.4963, lng: -66.8490, velocidad_kmh: 1, timestampMs: t0 + 4500 });
  assert.deepEqual(Array.from(r2.confirmedIds), [b1.trip.id]);
  assert.equal(r2.snapshot.aforo_actual, 1);

  const manual = store.confirmarDescenso('U-01', { cantidad: 1 });
  assert.equal(manual.confirmed, 1);
  assert.equal(manual.snapshot.aforo_actual, 0);
  assert.equal(store.undoLastExit('U-01'), true);
  assert.equal(store.snapshot('U-01').aforo_actual, 1);
});

test('F-07 qr-validation.js firma/verifica MUNC2, lee HID y normaliza padrón CSV', () => {
  const sb = createBrowserSandbox();
  const { qr } = sb.MoviLegacy;

  const token = qr.makeToken({ cedula: '27444555', nombres: 'Luis', apellidos: 'Gómez', rol: 'estudiante' });
  assert.ok(token.startsWith('MUNC2.'));
  const verified = qr.readToken(token);
  assert.equal(verified.ok, true);
  assert.equal(verified.payload.c, '27444555');

  const tampered = token.slice(0, -2) + 'xx';
  assert.equal(qr.readToken(tampered).ok, false);

  const hid = qr.createHidBuffer();
  let output = null;
  for (const ch of token) output = hid.key(ch, 1000);
  assert.equal(output, null);
  output = hid.key('Enter', 1010);
  assert.equal(output, token);

  const csvRows = qr.parseCSV('cedula;nombres;apellidos;rol;estatus\n12345678;Maria;Silva;Docente;Activo');
  const header = csvRows[0];
  const obj = Object.fromEntries(header.map((h, i) => [h, csvRows[1][i]]));
  const norm = qr.normalizePadron([obj]);
  assert.equal(norm.rows.length, 1);
  assert.equal(norm.rows[0].rol, 'docente');
  assert.equal(norm.rows[0].activo, true);
});

test('F-08/F-09 route-planner.js y voice.js interpretan destinos en español de Venezuela y calculan ETA', () => {
  const sb = createBrowserSandbox();
  const { routePlanner, voice } = sb.MoviLegacy;

  const parsed = voice.parseText('Oye Movi llévame desde Plaza Venezuela hasta Altamira por favor');
  assert.equal(parsed.status, 'confirmed');
  assert.equal(parsed.origin.id, 'plaza-venezuela');
  assert.equal(parsed.destination.id, 'altamira');

  const routes = [{
    id: 'R-CCS-1',
    nombre: 'Plaza Venezuela – Altamira',
    unidad: 'U-01',
    paradas: [
      { id: 'plaza-venezuela', nombre: 'Plaza Venezuela', lat: 10.4966, lng: -66.8851, orden: 1 },
      { id: 'altamira', nombre: 'Altamira', lat: 10.4963, lng: -66.8490, orden: 2 }
    ]
  }];
  const analysis = routePlanner.analyzeDestinationRoutes({
    destination: parsed.destination,
    origin: parsed.origin,
    routes
  });
  assert.equal(analysis.hasRoutes, true);
  assert.ok(analysis.primary.tripMinutes >= 2);
});

test('F-10 ai-assist.js responde en modo local-fallback seguro y valida entradas vacías', async () => {
  const sb = createBrowserSandbox();
  const { aiAssist } = sb.MoviLegacy;

  const invalid = await aiAssist.ask('   ');
  assert.equal(invalid.ok, false);

  const resp = await aiAssist.ask('¿Cómo veo el mapa y el aforo de la unidad?');
  assert.equal(resp.ok, true);
  assert.equal(resp.category, 'unit_status');
  assert.ok(resp.answer.includes('telemetría'));
});

test('Backend migrated libraries: auth PBKDF2, occupancy service y AI FAQ', async () => {
  const authLib = await import('../backend/src/lib/auth.js');
  const hash = await authLib.hashPassword('ClaveSegura2026');
  assert.ok(hash.startsWith('pbkdf2_sha256$100000$'));
  assert.equal(await authLib.verifyPassword('ClaveSegura2026', hash), true);
  assert.equal(await authLib.verifyPassword('OtraClave', hash), false);

  const { createDefaultOccupancyService } = await import('../backend/src/services/occupancy.js');
  const svc = createDefaultOccupancyService();
  svc.registerStop({ parada_id: 'TERM', ruta_id: 'R-IVIC-01', nombre: 'Terminal', lat: 10.4, lng: -66.97, es_terminal: true });
  const { trip } = await svc.abordar({ unidad_id: 'U-01', ruta_id: 'R-IVIC-01', pasajero_id: 'USR1', perfil_tarifario: 'ESTUDIANTE' });
  assert.equal(svc.snapshot('U-01').aforo_actual, 1);
  await svc.solicitarParada({ viaje_activo_id: trip.id, unidad_id: 'U-01', parada_destino_id: 'TERM' });
  const closed = await svc.finalizarCiclo('U-01');
  assert.equal(closed.closed, 1);
  assert.equal(closed.snapshot.aforo_actual, 0);

  const { answerFaq, FAQ_ANSWERS } = await import('../backend/src/lib/aiFaq.js');
  const fakeAi = { run: async () => ({ response: 'pilot_info' }) };
  const faqOk = await answerFaq('¿Qué es Movi?', fakeAi);
  assert.equal(faqOk.status, 'success');
  assert.equal(faqOk.answer, FAQ_ANSWERS.pilot_info);
  const faqDown = await answerFaq('Hola', null);
  assert.equal(faqDown.status, 'fallback');
});
