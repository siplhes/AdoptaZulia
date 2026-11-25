import { describe, it, expect } from 'vitest'
import { mapWithConcurrency } from '../../utils/concurrency'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('mapWithConcurrency', () => {
  it('returns results in input order even when work finishes out of order', async () => {
    const result = await mapWithConcurrency([30, 5, 15], 3, async (ms, index) => {
      await delay(ms)
      return `item-${index}`
    })

    expect(result).toEqual(['item-0', 'item-1', 'item-2'])
  })

  it('never runs more workers than the limit', async () => {
    let active = 0
    let maxActive = 0

    await mapWithConcurrency(Array.from({ length: 12 }, (_, i) => i), 3, async (item) => {
      active++
      maxActive = Math.max(maxActive, active)
      await delay(5)
      active--
      return item
    })

    expect(maxActive).toBeLessThanOrEqual(3)
    expect(maxActive).toBeGreaterThan(1)
  })

  it('handles an empty list', async () => {
    await expect(mapWithConcurrency([], 4, async () => 'x')).resolves.toEqual([])
  })

  it('clamps a limit larger than the list', async () => {
    const result = await mapWithConcurrency([1, 2], 10, async (n) => n * 2)
    expect(result).toEqual([2, 4])
  })

  it('propagates worker errors', async () => {
    await expect(
      mapWithConcurrency([1, 2, 3], 2, async (n) => {
        if (n === 2) throw new Error('boom')
        return n
      })
    ).rejects.toThrow('boom')
  })
})
