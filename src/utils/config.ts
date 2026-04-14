import fs from 'fs'
import YAML from 'yaml'
import type { ResolvedValidatorConfig, ValidatorConfig } from '../types.js'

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

  const config: ValidatorConfig =
    YAML.parse(fs.readFileSync(configPath, 'utf8')) ?? {}

  return {
    helpers: config.helpers ?? [],
    validators: config.validators ?? []
  }
}
