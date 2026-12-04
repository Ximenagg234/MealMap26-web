// El paso a paso viene como texto, un paso por línea y a veces ya numerado
export function toSteps(instructions: string | null): string[] {
  return (instructions ?? '')
    .split('\n')
    .map((step) => step.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter(Boolean);
}

// Primer tiempo que mencione el paso, en segundos, para ofrecer un temporizador
export function stepSeconds(step: string): number | null {
  const match = /(\d+)\s*(minutos?|min\b|horas?\b)/i.exec(step);
  if (!match) return null;
  const unit = match[2].toLowerCase().startsWith('h') ? 3600 : 60;
  return Number(match[1]) * unit || null;
}

export function formatClock(seconds: number): string {
  const rest = String(seconds % 60).padStart(2, '0');
  return `${Math.floor(seconds / 60)}:${rest}`;
}
