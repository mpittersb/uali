const SLOT_TIMES = ['9:30', '11:15', '12:30', '16:00', '17:30'];

export type SimulatedSlot = { label: string };

function madridTodayUTC(): Date {
  const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
  return new Date(`${isoDate}T00:00:00Z`);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function timeForDate(date: Date): string {
  return SLOT_TIMES[date.getUTCDate() % SLOT_TIMES.length];
}

function formatDate(date: Date): string {
  const label = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function toSlot(date: Date): SimulatedSlot {
  return { label: `${formatDate(date)} a las ${timeForDate(date)}` };
}

export type ClinicAvailability = {
  estaSemana: SimulatedSlot[];
  semanaQueViene: SimulatedSlot[];
};

/**
 * Huecos ficticios para la demo, calculados sobre el día de la semana real
 * (Europe/Madrid) para no ofrecer nunca una fecha ya pasada. Si no queda
 * ningún día laborable en la semana en curso (viernes, sábado o domingo),
 * "estaSemana" sale vacía y solo se ofrece la semana siguiente.
 */
export function getSimulatedAvailability(referenceDate: Date = madridTodayUTC()): ClinicAvailability {
  const todayDow = referenceDate.getUTCDay(); // 0=domingo..6=sábado
  const isoDow = todayDow === 0 ? 7 : todayDow; // 1=lunes..7=domingo

  const estaSemana: SimulatedSlot[] = [];
  for (let dow = isoDow + 1; dow <= 5 && estaSemana.length < 2; dow += 1) {
    estaSemana.push(toSlot(addDays(referenceDate, dow - isoDow)));
  }

  const daysToNextMonday = 8 - isoDow;
  const nextMonday = addDays(referenceDate, daysToNextMonday);
  const semanaQueViene = [0, 2, 4].map((offset) => toSlot(addDays(nextMonday, offset)));

  return { estaSemana, semanaQueViene };
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Cita existente ficticia para la demo de "cambiar/anular visita". Se elige
 * de forma estable por clínica (misma cita durante toda la conversación) a
 * partir de los huecos simulados, así que respeta la misma regla de no caer
 * en una fecha pasada.
 */
export function getSimulatedExistingAppointment(slug: string, availability: ClinicAvailability): SimulatedSlot {
  const candidates = [...availability.estaSemana, ...availability.semanaQueViene];
  const index = hashString(slug) % candidates.length;
  return candidates[index];
}

const SEGUROS_POOL = [
  'Adeslas Dental',
  'Sanitas Dental',
  'DKV Dentisalud',
  'Asisa Dental',
  'Caser Dental',
  'Mapfre Dental',
];

/** Lista de aseguradoras simulada para la demo (no son datos reales de la clínica). */
export function getSimulatedSeguros(slug: string): string[] {
  const start = hashString(slug) % SEGUROS_POOL.length;
  return [0, 1, 2].map((offset) => SEGUROS_POOL[(start + offset) % SEGUROS_POOL.length]);
}
