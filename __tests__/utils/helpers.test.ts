import { jest } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import { loadTemplateHelpers } from '../../src/utils/helpers.js'

describe('loadTemplateHelpers()', () => {
  afterEach(() => {
    jest.resetAllMocks()
    jest.restoreAllMocks()
  })

  it('Loads helpers from validator config', async () => {
    const helpers = await loadTemplateHelpers(
      path.resolve('__fixtures__/helpers')
    )

    expect(helpers.uppercase('hello')).toBe('HELLO')
  })

  it('Throws when a helper does not export a function', async () => {
    await expect(
      loadTemplateHelpers(path.resolve('__fixtures__/invalid-helper'))
    ).rejects.toThrow(
      "Helper 'broken' must export a default function from 'broken.js'"
    )
  })

  it('Throws when a helper name conflicts with a built-in helper', async () => {
    jest.spyOn(fs, 'existsSync').mockReturnValue(true)
    jest
      .spyOn(fs, 'readFileSync')
      .mockReturnValue(
        'helpers:\n  - name: newlines\n    script: uppercase.js\n'
      )

    await expect(loadTemplateHelpers(process.cwd())).rejects.toThrow(
      "Cannot override the built-in Handlebars helper 'newlines'"
    )
  })

  it('Throws when a helper script escapes the validator directory', async () => {
    jest.spyOn(fs, 'existsSync').mockReturnValue(true)
    jest
      .spyOn(fs, 'readFileSync')
      .mockReturnValue('helpers:\n  - name: escape\n    script: ../escape.js\n')

    await expect(loadTemplateHelpers(process.cwd())).rejects.toThrow(
      "Template helper 'escape' must reference a script inside '.github/validator': '../escape.js'"
    )
  })
})
