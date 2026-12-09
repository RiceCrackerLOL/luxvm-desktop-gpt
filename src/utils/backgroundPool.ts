type TaskType = 'power-summary' | 'world-chunk'
type PendingTask = { id: number; type: TaskType; payload: unknown; resolve: (value: any) => void; reject: (reason: Error) => void }
type WorkerSlot = { worker: Worker; task: PendingTask | null }
const MAX_WORKERS = 3
let nextId = 1
const queue: PendingTask[] = []
const slots: WorkerSlot[] = []
function pump() {
  for (const slot of slots) {
    if (slot.task || queue.length === 0) continue
    const task = queue.shift()!
    slot.task = task
    slot.worker.postMessage({ id: task.id, type: task.type, payload: task.payload })
  }
}
function createSlot(): WorkerSlot {
  const worker = new Worker(new URL('../workers/background.worker.ts', import.meta.url), { type: 'module' })
  const slot: WorkerSlot = { worker, task: null }
  worker.onmessage = (event: MessageEvent<{ id: number; result?: unknown; error?: string }>) => {
    const task = slot.task
    if (!task || task.id !== event.data.id) return
    slot.task = null
    if (event.data.error) task.reject(new Error(event.data.error))
    else task.resolve(event.data.result)
    pump()
  }
  worker.onerror = () => {
    const task = slot.task
    slot.task = null
    if (task) task.reject(new Error('A background worker stopped unexpectedly.'))
    worker.terminate()
    const index = slots.indexOf(slot)
    if (index >= 0) slots.splice(index, 1)
    if (queue.length && slots.length === 0) {
      try { slots.push(createSlot()) }
      catch { while (queue.length) queue.shift()!.reject(new Error('Background workers are unavailable in this browser.')) }
    }
    pump()
  }
  return slot
}
export function runBackgroundTask<T>(type: TaskType, payload: unknown): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    queue.push({ id: nextId++, type, payload, resolve, reject })
    while (slots.length < MAX_WORKERS && slots.length < queue.length + slots.filter((slot) => slot.task !== null).length) {
      try { slots.push(createSlot()) } catch (error: any) { if (slots.length === 0) { while (queue.length) queue.shift()!.reject(new Error(error?.message || 'Background workers are unavailable.')) }; break }
    }
    pump()
  })
}
