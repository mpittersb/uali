import Anthropic from '@anthropic-ai/sdk';
import { FinishReason, FunctionCallingConfigMode, GoogleGenAI } from '@google/genai';
import { inferProvider, resolveApiKey, resolveModel, type LlmTask } from './config';

export type LlmMessage = {
  role: 'user' | 'assistant';
  content: string;
};

/** Herramienta única que el modelo está obligado a invocar, en vez de escribir texto libre. */
export type LlmTool = {
  name: string;
  description: string;
  /** JSON Schema del objeto que debe devolver el modelo. */
  schema: Record<string, unknown>;
};

export type GenerateTextParams = {
  system: string;
  messages: LlmMessage[];
  maxTokens: number;
  /** Fuerza que el modelo devuelva JSON en vez de texto libre (no todos los proveedores lo soportan igual). */
  jsonResponse?: boolean;
  /** Si se pasa, el modelo debe responder llamando a esta herramienta; `generateText` devuelve su `input` ya parseado en vez de texto. */
  tool?: LlmTool;
};

/**
 * Se lanza cuando la respuesta del proveedor se corta por `max_tokens` antes
 * de completar la llamada a la herramienta forzada: el JSON de `input` puede
 * venir a medias, así que no hay nada seguro que devolver.
 */
export class LlmTruncatedError extends Error {
  constructor(task: string) {
    super(`Respuesta truncada por límite de tokens en la tarea "${task}"`);
    this.name = 'LlmTruncatedError';
  }
}

// Cachea un cliente por API key y proveedor: si dos tareas usan la misma
// credencial comparten cliente; si cada una define la suya, cada una obtiene el suyo.
const anthropicClients = new Map<string, Anthropic>();
const googleClients = new Map<string, GoogleGenAI>();

// Sin esto, una llamada que se queda colgada en el proveedor (rechazo de
// moderación sin respuesta, corte de red) deja al paciente viendo "escribiendo…"
// indefinidamente: el chat no tiene su propio timeout, así que depende de este.
const LLM_TIMEOUT_MS = 20_000;

function getAnthropicClient(apiKey: string): Anthropic {
  let client = anthropicClients.get(apiKey);
  if (!client) {
    client = new Anthropic({ apiKey, timeout: LLM_TIMEOUT_MS });
    anthropicClients.set(apiKey, client);
  }
  return client;
}

function getGoogleClient(apiKey: string): GoogleGenAI {
  let client = googleClients.get(apiKey);
  if (!client) {
    client = new GoogleGenAI({ apiKey, httpOptions: { timeout: LLM_TIMEOUT_MS } });
    googleClients.set(apiKey, client);
  }
  return client;
}

async function generateWithAnthropic(
  apiKey: string,
  model: string,
  task: LlmTask,
  params: GenerateTextParams,
): Promise<string | Record<string, unknown>> {
  const client = getAnthropicClient(apiKey);
  const response = await client.messages.create({
    model,
    max_tokens: params.maxTokens,
    system: params.system,
    messages: params.messages.map((message) => ({ role: message.role, content: message.content })),
    ...(params.tool
      ? {
          tools: [
            {
              name: params.tool.name,
              description: params.tool.description,
              input_schema: params.tool.schema as Anthropic.Tool.InputSchema,
            },
          ],
          tool_choice: { type: 'tool' as const, name: params.tool.name },
        }
      : {}),
  });

  if (params.tool) {
    const toolUseBlock = response.content.find((block) => block.type === 'tool_use');
    if (response.stop_reason === 'max_tokens' || !toolUseBlock || toolUseBlock.type !== 'tool_use') {
      throw new LlmTruncatedError(task);
    }
    return toolUseBlock.input as Record<string, unknown>;
  }

  const textBlock = response.content.find((block) => block.type === 'text');
  return textBlock && textBlock.type === 'text' ? textBlock.text : '';
}

async function generateWithGoogle(
  apiKey: string,
  model: string,
  task: LlmTask,
  params: GenerateTextParams,
): Promise<string | Record<string, unknown>> {
  const client = getGoogleClient(apiKey);
  const response = await client.models.generateContent({
    model,
    contents: params.messages.map((message) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content }],
    })),
    config: {
      systemInstruction: params.system,
      maxOutputTokens: params.maxTokens,
      // Sin esto, los modelos "thinking" de Gemini consumen maxOutputTokens en
      // razonamiento interno antes de escribir, cortando la respuesta a medias
      // y añadiendo latencia. Este agente es un chat guionado de baja latencia,
      // no una tarea de razonamiento: el thinking no aporta aquí. Presupuesto
      // mínimo en vez de 0: algunos modelos (p. ej. gemini-3.6-flash) rechazan
      // desactivar el thinking del todo y devuelven INVALID_ARGUMENT con 0.
      thinkingConfig: { thinkingBudget: 128 },
      ...(params.jsonResponse ? { responseMimeType: 'application/json' } : {}),
      ...(params.tool
        ? {
            tools: [{ functionDeclarations: [{ name: params.tool.name, description: params.tool.description, parameters: params.tool.schema }] }],
            toolConfig: {
              functionCallingConfig: {
                mode: FunctionCallingConfigMode.ANY,
                allowedFunctionNames: [params.tool.name],
              },
            },
          }
        : {}),
    },
  });

  if (params.tool) {
    const functionCall = response.functionCalls?.[0];
    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason === FinishReason.MAX_TOKENS || !functionCall?.args) {
      throw new LlmTruncatedError(task);
    }
    return functionCall.args as Record<string, unknown>;
  }

  return response.text ?? '';
}

/**
 * Genera texto para una tarea de LLM concreta (`extract`, `agent`), usando el
 * modelo y la credencial que esa tarea tenga definidos en variables de entorno
 * (ver `lib/llm/config.ts`). El proveedor (Anthropic, Google) se deduce del
 * nombre del modelo, así que cambiar de proveedor en una tarea es solo cambiar
 * su variable de modelo y su variable de API key.
 */
export async function generateText(
  task: LlmTask,
  params: GenerateTextParams,
): Promise<string | Record<string, unknown>> {
  const model = resolveModel(task);
  const apiKey = resolveApiKey(task);
  const provider = inferProvider(model);

  if (provider === 'anthropic') {
    return generateWithAnthropic(apiKey, model, task, params);
  }
  return generateWithGoogle(apiKey, model, task, params);
}
