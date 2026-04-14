import type Handlebars from 'handlebars'
import type { TemplateHelper, TemplateHelpers } from '../types.js'
import { loadValidatorConfig } from './config.js'

const RESERVED_HELPER_NAMES = new Set(['newlines'])

/**
 * Load custom Handlebars helpers from the checked out repository.
 */
export async function loadTemplateHelpers(
  workspace: string
): Promise<TemplateHelpers> {
  const { helpers } = loadValidatorConfig(workspace)
  const loadedHelpers: TemplateHelpers = {}

  for (const helper of helpers) {
    validateTemplateHelper(helper)

    if (RESERVED_HELPER_NAMES.has(helper.name)) {
      throw new Error(
        `Cannot override the built-in Handlebars helper '${helper.name}'`
      )
    }

    const importedModule: unknown = (
      await import(`${workspace}/.github/validator/${helper.script}`)
    ).default

    if (typeof importedModule !== 'function') {
      throw new Error(
        `Helper '${helper.name}' must export a default function from '${helper.script}'`
      )
    }

    loadedHelpers[helper.name] = importedModule as Handlebars.HelperDelegate
  }

  return loadedHelpers
}

function validateTemplateHelper(helper: TemplateHelper): void {
  if (helper.name.trim() === '') {
    throw new Error('Template helper name cannot be empty')
  }

  if (helper.script.trim() === '') {
    throw new Error(
      `Template helper '${helper.name}' must specify a non-empty script path`
    )
  }
}
