import fs from 'fs'
import Handlebars from 'handlebars'
import { dedent } from 'ts-dedent'
import type { TemplateHelpers } from '../types.js'

export const builtInHelpers: TemplateHelpers = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  newlines: (input: any): string => {
    if (typeof input !== 'string') return JSON.stringify(input)
    else return input.replaceAll('\n', '<br>')
  }
}

export const builtInHelperNames = new Set(Object.keys(builtInHelpers))

/**
 * Compile a message using a given template and context
 *
 * @param template The template to compile
 * @param ctx The context to use when compiling the template
 * @param customHelpers Optional custom Handlebars helpers
 * @returns The compiled message
 */
export function compileTemplate(
  template: string,
  ctx: object,
  customHelpers: TemplateHelpers = {}
): string {
  // Load the template
  const templateFile: string = fs.readFileSync(template, 'utf8')
  const handlebars = Handlebars.create()

  for (const [name, helper] of Object.entries(builtInHelpers)) {
    handlebars.registerHelper(name, helper)
  }

  for (const [name, helper] of Object.entries(customHelpers)) {
    if (builtInHelperNames.has(name)) {
      throw new Error(
        `Custom helper '${name}' conflicts with a built-in helper`
      )
    }

    handlebars.registerHelper(name, helper)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const compiledTemplate: HandlebarsTemplateDelegate<any> =
    handlebars.compile(templateFile)

  return dedent(compiledTemplate(ctx))
}
