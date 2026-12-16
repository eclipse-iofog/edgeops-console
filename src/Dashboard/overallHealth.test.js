import { describe, expect, it } from 'vitest'
import { overallHealth } from './index'

describe('overallHealth', () => {
  it('shows a percentage, or a dash when there is nothing yet', () => {
    expect(overallHealth(1, 4)).toBe('25%')
    expect(overallHealth(0, 0)).toBe('–')
  })
})
