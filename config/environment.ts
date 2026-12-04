import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';

function readLocalEnvironment(): Record<string, string | undefined> {
  try {
    return parseEnv(readFileSync(resolve(__dirname, '../.env.local'), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {};
    throw error;
  }
}

const localEnv = readLocalEnvironment();

function environmentValue(name: string): string | undefined {
  return process.env[name] ?? localEnv[name];
}

export const apiBaseURL = environmentValue('API_BASE_URL') || 'http://127.0.0.1:5010';
export const apiKey = process.env.MICROSERVICES_API_KEY ?? process.env.BG_API_Key
  ?? localEnv.MICROSERVICES_API_KEY ?? localEnv.BG_API_Key;

const serviceEndpoints = {
  listings: { port: 5001, variable: 'LISTINGS_API_BASE_URL' },
  users: { port: 5002, variable: 'USERS_API_BASE_URL' },
  tenants: { port: 5003, variable: 'TENANTS_API_BASE_URL' },
  property: { port: 5004, variable: 'PROPERTY_API_BASE_URL' },
  inventory: { port: 5005, variable: 'INVENTORY_API_BASE_URL' },
  price: { port: 5006, variable: 'PRICE_API_BASE_URL' },
  search: { port: 5007, variable: 'SEARCH_API_BASE_URL' },
  platform: { port: 5010, variable: 'PLATFORM_API_BASE_URL' },
} as const;

export type Service = keyof typeof serviceEndpoints;
export const services = Object.keys(serviceEndpoints) as Service[];

export function serviceBaseURL(service: Service): string {
  const { port, variable } = serviceEndpoints[service];
  const defaultURL = service === 'platform' ? apiBaseURL : `http://127.0.0.1:${port}`;
  return environmentValue(variable) || defaultURL;
}

export function readApiLatencyBudget(): number {
  const budget = Number(environmentValue('API_LATENCY_BUDGET_MS') ?? '1500');
  if (!Number.isSafeInteger(budget) || budget <= 0) {
    throw new Error('API_LATENCY_BUDGET_MS must be a positive integer in milliseconds');
  }
  return budget;
}
