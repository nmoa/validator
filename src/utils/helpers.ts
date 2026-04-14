import type Handlebars from 'handlebars'
import path from 'path'
import { pathToFileURL } from 'url'
import type { TemplateHelpers } from '../types.js'
import { builtInHelperNames } from './compile.js'
import { loadValidatorConfig } from './config.js'

/**
 * Load custom Handlebars helpers from the checked out repository.
 */
export async function loadTemplateHelpers(
  workspace: string
): Promise<TemplateHelpers> {
  const { helpers } = loadValidatorConfig(workspace)
  const loadedHelpers: TemplateHelpers = {}

  for (const helper of helpers) {
    if (builtInHelperNames.has(helper.name)) {
      throw new Error(
        `Cannot override the built-in Handlebars helper '${helper.name}'`
      )
    }

    const scriptPath = resolveTemplateHelperScriptPath(
      workspace,
      helper.name,
      helper.script
    )

    const importedModule: unknown = (
      await import(pathToFileURL(scriptPath).href)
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

function resolveTemplateHelperScriptPath(
  workspace: string,
  helperName: string,
  scriptPath: string
): string {
  const validatorDirectory = path.resolve(workspace, '.github', 'validator')

  if (path.isAbsolute(scriptPath)) {
    throw new Error(
      `Template helper '${helperName}' must reference a script inside '.github/validator': '${scriptPath}'`
    )
  }

  const resolvedPath = path.resolve(validatorDirectory, scriptPath)
  const relativePath = path.relative(validatorDirectory, resolvedPath)

  if (
    relativePath === '..' ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error(
      `Template helper '${helperName}' must reference a script inside '.github/validator': '${scriptPath}'`
    )
  }

  return resolvedPath
}
