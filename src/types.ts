import type Handlebars from 'handlebars'

export type Validator = {
  field: string
  script: string
}

export type TemplateHelper = {
  name: string
  script: string
}

export type ValidatorConfig = {
  helpers?: TemplateHelper[]
  validators?: Validator[]
}

export type ResolvedValidatorConfig = {
  helpers: TemplateHelper[]
  validators: Validator[]
}

export type TemplateHelpers = Record<string, Handlebars.HelperDelegate>
