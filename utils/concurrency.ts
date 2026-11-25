/**
 * Run async workers over a list with a bounded concurrency.
 *
 * Results keep the input order. The first rejection aborts the batch
 * (workers already in flight finish their current item).
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length)
  if (items.length === 0) return results

  const concurrency = Math.max(1, Math.min(Math.trunc(limit) || 1, items.length))
  let nextIndex = 0

  const runners = Array.from({ length: concurrency }, async () => {
    while (true) {
      const index = nextIndex++
      if (index >= items.length) return
      results[index] = await worker(items[index]!, index)
    }
  })

  await Promise.all(runners)
  return results
}
