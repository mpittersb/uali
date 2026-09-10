/**
 * Configuración de modelo y credenciales por tarea de LLM.
 *
 * Cada tarea define su propio modelo y su propia API key mediante variables
 * de entorno dedicadas. No hay modelo por defecto ni credencial compartida
 * entre tareas: si falta la variable de una tarea, esa tarea falla en vez de
 * usar en silencio el modelo o la key de otra.
 */

export type LlmTask = 'agent';

export type LlmProvider = 'anthropic' | 'google';

export type LlmTaskConfig = {
  /** Variable de entorno que define el modelo a usar para esta tarea. */
  modelEnvVar: string;
  /** Variable de entorno que define la API key a usar para esta tarea. */
  apiKeyEnvVar: string;
};

export const LLM_TASK_CONFIG: Record<LlmTask, LlmTaskConfig> = {
  agent: {
    modelEnvVar: 'LLM_MODEL_AGENT',
    apiKeyEnvVar: 'LLM_API_KEY_AGENT',
  },
};

export function resolveModel(task: LlmTask): string {
  const config = LLM_TASK_CONFIG[task];
  const model = process.env[config.modelEnvVar];
  if (!model) {
    throw new Error(`Falta definir ${config.modelEnvVar} (modelo de la tarea "${task}")`);
  }
  return model;
}

export function resolveApiKey(task: LlmTask): string {
  const config = LLM_TASK_CONFIG[task];
  const apiKey = process.env[config.apiKeyEnvVar];
  if (!apiKey) {
    throw new Error(`Falta definir ${config.apiKeyEnvVar} (credencial de la tarea "${task}")`);
  }
  return apiKey;
}

/** Deduce el proveedor a partir del prefijo del nombre del modelo. */
export function inferProvider(model: string): LlmProvider {
  if (model.startsWith('claude-')) return 'anthropic';
  if (model.startsWith('gemini-')) return 'google';
  throw new Error(`No se reconoce el proveedor del modelo "${model}" (prefijos soportados: claude-, gemini-)`);
}
