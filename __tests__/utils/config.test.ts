import { jest } from '@jest/globals'
import fs from 'fs'
import { loadValidatorConfig } from '../../src/utils/config.js'

describe('loadValidatorConfig()', () => {
  afterEach(() => {
    jest.resetAllMocks()
    jest.restoreAllMocks()
  })

  it('Defaults missing sections to empty arrays', () => {
    jest.spyOn(fs, 'existsSync').mockReturnValue(true)
    jest
      .spyOn(fs, 'readFileSync')
      .mockReturnValue(
        'helpers:\n  - name: uppercase\n    script: uppercase.js\n'
      )

    expect(loadValidatorConfig(process.cwd())).toEqual({
      helpers: [
        {
          name: 'uppercase',
          script: 'uppercase.js'
        }
      ],
      validators: []
    })
  })

  it('Throws when helpers is not an array', () => {
    jest.spyOn(fs, 'existsSync').mockReturnValue(true)
    jest.spyOn(fs, 'readFileSync').mockReturnValue('helpers: uppercase.js\n')

    expect(() => loadValidatorConfig(process.cwd())).toThrow(
      "Validator config 'helpers' must be an array"
    )
  })

  it('Throws when validator entries are missing required fields', () => {
    jest.spyOn(fs, 'existsSync').mockReturnValue(true)
    jest
      .spyOn(fs, 'readFileSync')
      .mockReturnValue('validators:\n  - field: read-team\n')

    expect(() => loadValidatorConfig(process.cwd())).toThrow(
      "Validator config 'validators[0].script' must be a non-empty string"
    )
  })
})
