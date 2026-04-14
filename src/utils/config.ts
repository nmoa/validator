import fs from 'fs'
import YAML from 'yaml'
import type {
    ResolvedValidatorConfig,
    TemplateHelper,
    Validator
} from '../types.js'

/**
 * Load validator configuration from the checked out repository.
 *
 * Missing config or missing sections are treated as empty arrays.
 */
export function loadValidatorConfig(
  workspace: string
): ResolvedValidatorConfig {
  const configPath = `${workspace}/.github/validator/config.yml`

  if (!fs.existsSync(configPath)) {
    return {
      helpers: [],
      validators: []
    }
  }

  const config: unknown = YAML.parse(fs.readFileSync(configPath, 'utf8')) ?? {}

  if (isRecord(config) === false) {
    throw new Error('Validator config must be an object')
  }

  return {
    helpers: validateConfigSection(config.helpers, 'helpers', validateHelper),
    validators: validateConfigSection(
      config.validators,
      'validators',
      validateValidator
    )
  }
}

function validateConfigSection<T>(
  value: unknown,
  sectionName: string,
  validateEntry: (value: unknown, index: number) => T
): T[] {
  if (value === undefined) {
    return []
  }

  if (Array.isArray(value) === false) {
    throw new Error(`Validator config '${sectionName}' must be an array`)
  }

  return value.map((entry, index) => validateEntry(entry, index))
}

function validateHelper(value: unknown, index: number): TemplateHelper {
  if (isRecord(value) === false) {
    throw new Error(`Validator config 'helpers[${index}]' must be an object`)
  }

  return {
    name: getRequiredString(value.name, `helpers[${index}].name`),
    script: getRequiredString(value.script, `helpers[${index}].script`)
  }
}

function validateValidator(value: unknown, index: number): Validator {
  if (isRecord(value) === false) {
    throw new Error(`Validator config 'validators[${index}]' must be an object`)
  }

  return {
    field: getRequiredString(value.field, `validators[${index}].field`),
    script: getRequiredString(value.script, `validators[${index}].script`)
  }
}

function getRequiredString(value: unknown, propertyName: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(
      `Validator config '${propertyName}' must be a non-empty string`
    )
  }

  return value
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray(value) === false
  )
}
