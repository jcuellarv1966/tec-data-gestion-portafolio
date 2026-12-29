import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * T9.5 — Script de prueba de carga y estrés con k6 para Tec Data
 * Simula hasta 500 VUs concurrentes sobre la aplicación en Vercel.
 * Umbrales: p(95) < 500ms, tasa de fallos < 1%.
 */
export const options = {
  stages: [
    { duration: '30s', target: 50 },   // Ramp-up a 50 usuarios
    { duration: '1m', target: 200 },   // Subida a 200 usuarios
    { duration: '1m', target: 500 },   // Pico de carga a 500 VUs
    { duration: '30s', target: 100 },  // Descenso
    { duration: '10s', target: 0 },    // Ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // El 95% de las peticiones deben responder en menos de 500ms
    http_req_failed: ['rate<0.01'],    // Menos del 1% de errores
  },
};

const BASE_URL = __ENV.TARGET_URL || 'https://tec-data-gestion-portafolio-r1ym.vercel.app';

export default function () {
  // 1. Petición a la página principal / SPA root
  let resHome = http.get(BASE_URL);
  check(resHome, {
    'status es 200 (Home)': (r) => r.status === 200,
  });

  sleep(1);

  // 2. Petición a la ruta de Mercado
  let resMercado = http.get(`${BASE_URL}/mercado`);
  check(resMercado, {
    'status es 200 (Mercado)': (r) => r.status === 200,
  });

  sleep(1);
}
