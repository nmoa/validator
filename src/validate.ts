import * as core from '@actions/core'
import { FormattedField, ParsedBody } from './interfaces.js'
import { loadValidatorConfig } from './utils/config.js'
import { validateCheckboxes } from './validate/checkboxes.js'
import { validateDropdown } from './validate/dropdown.js'
import { validateInput } from './validate/input.js'
import { validateTextarea } from './validate/textarea.js'

/**
 * Validates the parsed issue body against the parsed issue form template
 * @param template The parsed issue form template
 * @param issue The parsed issue body
 * @param workspace The path to the workspace
 * @returns A list of errors (empty list means the issue is valid)
 */
export async function validate(
  template: { [key: string]: FormattedField },
  issue: ParsedBody,
  workspace: string
): Promise<string[]> {
  const errors: string[] = []

  core.info('Starting standard validation')

  // Type-specific validations
  for (const [key, props] of Object.entries(template))
    if (props.type === 'input') validateInput(key, props, issue, errors)
    else if (props.type === 'textarea')
      validateTextarea(key, props, issue, errors)
    else if (props.type === 'dropdown')
      validateDropdown(key, props, issue, errors)
    else if (props.type === 'checkboxes')
      validateCheckboxes(key, props, issue, errors)

  const config = loadValidatorConfig(workspace)

  // If there are no custom validators, return the normal validation errors
  if (config.validators.length === 0) {
    core.info('No custom validators configured, returning standard errors')
    return errors
  }

  for (const validator of config.validators) {
    if (Object.keys(issue).includes(validator.field) === false) {
      core.info(
        `Field '${validator.field}' not found in issue, skipping validator`
      )
      continue
    }

    core.info(
      `Running custom validator '${validator.script}' on '${validator.field}'`
    )

    // Import the script for the validator
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const script: any = (
      await import(`${workspace}/.github/validator/${validator.script}`)
    ).default

    // Run the method, passing in the issue data for that field (if any)
    const result: string = await script(issue[validator.field])
    core.info(`Result: ${result}`)

    // If the script returns an error, add it to the list
    if (result !== 'success')
      errors.push(`Invalid ${validator.field}: ${result}`)
  }

  return errors
}
