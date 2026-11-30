import dotenvFlow from "dotenv-flow";

if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = "development";
}

dotenvFlow.config({
  default_node_env: "development",
  silent: true,
});

export class EnvManager {
  /**
   * Get environment variable as string.
   * @param key Name of the environment variable.
   * @param defaultValue Optional default value if the variable is not set.
   * @returns Value of the environment variable.
   * @throws Error if the variable is not set and no default value is provided.
   */
  static get(key: string, defaultValue?: string): string {
    const value = process.env[key];
    if (value === undefined) {
      if (defaultValue !== undefined) {
        return defaultValue;
      }
      throw new Error(`Environment variable "${key}" is not defined.`);
    }
    return value;
  }

  /**
   * Get environment variable as number.
   * @param key Name of the environment variable.
   * @param defaultValue Optional default value if the variable is not set or is not a valid number.
   * @returns Value of the environment variable as a number.
   */
  static getNumber(key: string, defaultValue?: number): number {
    const value = process.env[key];
    if (value === undefined) {
      if (defaultValue !== undefined) {
        return defaultValue;
      }
      throw new Error(`Environment variable "${key}" is not defined.`);
    }
    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
      if (defaultValue !== undefined) {
        return defaultValue;
      }
      throw new Error(
        `Environment variable "${key}" is not a valid number: "${value}"`,
      );
    }
    return parsed;
  }

  /**
   * Get environment variable as boolean.
   * @param key Name of the environment variable.
   * @param defaultValue Optional default value if the variable is not set.
   * @returns True if the value is 'true' (case-insensitive), otherwise false.
   */
  static getBoolean(key: string, defaultValue?: boolean): boolean {
    const value = process.env[key];
    if (value === undefined) {
      if (defaultValue !== undefined) {
        return defaultValue;
      }
      throw new Error(`Environment variable "${key}" is not defined.`);
    }
    return value.toLowerCase() === "true";
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Viz ERP env keys and helpers
  // ═══════════════════════════════════════════════════════════════════════════

  static readonly DEFAULT_MODULE = 'DEFAULT_MODULE';
  static readonly TENANT_CODE = 'TENANT_CODE';
  static readonly STAGE = 'STAGE';
  static readonly BASE_DOMAIN = 'BASE_DOMAIN';

  static readonly MODULE_CODES = ['is', 'ac', 'hr', 'am', 'identity'] as const;
  static readonly STAGE_CODES = ["qa", "uat"] as const;


  static isModuleCode(value: string): value is VizModuleCode {
    return (this.MODULE_CODES as readonly string[]).includes(value);
  }

  static isEnvCode(value: string) {
    return (this.STAGE_CODES as readonly string[]).includes(value);
  }

  static getModule(defaultValue?: VizModuleCode): VizModuleCode {
    const raw = process.env[this.DEFAULT_MODULE]?.trim();
    if (raw && this.isModuleCode(raw)) return raw;
    return defaultValue ?? this.MODULE_CODES[0];
  }

  static normalizeUrl(url: string): string {
    const trimmed = url.trim();
    if (!trimmed) return trimmed;
    return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
  }

  static getTenant(defaultValue = 'tenant1'): string {
    return this.get(this.TENANT_CODE, defaultValue);
  }

  static getStage(defaultValue = 'qa'): string {
    return this.get(this.STAGE, defaultValue);
  }

  static getBaseDomain(defaultValue = 'vizerp.vn'): string {
    return this.get(this.BASE_DOMAIN, defaultValue);
  }

  static getBaseUrl(options?: {
    module?: VizModuleCode;
    tenant?: string;
    stage?: string;
    domain?: string;
  }): string {
    const module = options?.module ?? this.getModule();
    const tenant = options?.tenant ?? this.getTenant();
    const stage = (options?.stage ?? this.getStage()).trim();
    const domain = options?.domain ?? this.getBaseDomain();
    const base = `https://${module}.${tenant}.${stage}.${domain}`;
    return base.endsWith('/') ? base : `${base}/`;
  }

  static getLoginUrl(options?: {
    loginModule?: string;
    stage?: string;
    domain?: string;
  }): string {
      const stage = (options?.stage ?? this.getStage()).trim();
    const domain = options?.domain ?? this.getBaseDomain();
    const base = `https://identity.${stage}.${domain}`;
    return base.endsWith('/') ? base : `${base}/`;
  }
}

/** App module code type derived from VIZ_MODULE_CODES (is | ac | hr | am). */
export type VizModuleCode = (typeof EnvManager.MODULE_CODES)[number];
