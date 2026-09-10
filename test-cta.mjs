import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('http://localhost:3000/demo/artclinic', { waitUntil: 'networkidle' });

async function sendAndWait(texto) {
  const input = page.getByPlaceholder('Escribe como si fueras un paciente…');
  await input.fill(texto);
  await page.getByRole('button', { name: 'Enviar' }).click();
  await page.waitForTimeout(500);
  await page.waitForFunction(() => !document.body.innerText.includes('escribiendo…'), { timeout: 30000 });
  await page.waitForTimeout(300);
}

const mensajes = [
  'Hola, quiero pedir cita',       // 1
  'Por la mañana esta semana',     // 2
  'El primero que digas',          // 3 -> debería aparecer el CTA periódico
  '¿Y si llego tarde qué pasa?',    // 4 -> fuera de guion, CTA inline, resetea contador
  'Vale gracias',                  // 5
  'Adios',                         // 6 -> NO debería aparecer el CTA (contador se reseteó en el 4, van solo 2)
];

for (const [i, texto] of mensajes.entries()) {
  await sendAndWait(texto);
  const bodyText = await page.locator('body').innerText();
  const periodicCount = (bodyText.match(/Así es como funcionaría tu agente/g) || []).length;
  const linkCount = await page.getByRole('link', { name: 'reservar una llamada' }).count();
  console.log(`Tras mensaje ${i + 1} ("${texto}"): CTA periódico visto ${periodicCount}x total, ${linkCount} enlaces "reservar una llamada" en pantalla`);
}

console.log('\n--- Texto final del chat ---\n', await page.locator('body').innerText());

await browser.close();
