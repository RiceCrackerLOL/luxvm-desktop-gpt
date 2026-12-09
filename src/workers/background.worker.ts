type TaskMessage = { id: number; type: 'power-summary' | 'world-chunk'; payload: any }
const scope: any = self
scope.onmessage = (event: MessageEvent<TaskMessage>) => {
  const { id, type, payload } = event.data
  try {
    if (type === 'power-summary') {
      const baseText = String(payload.baseText), exponentText = String(payload.exponentText)
      const base = BigInt(baseText), exponent = BigInt(exponentText)
      if (base < 2n || exponent < 0n || exponent > 10n ** 30n) throw new Error('This exponent is outside the supported range.')
      const modulus = 10n ** 50n
      let p = exponent, factor = base % modulus, tail = 1n
      while (p > 0n) { if (p & 1n) tail = (tail * factor) % modulus; factor = (factor * factor) % modulus; p >>= 1n }
      const prefixLength = Math.min(16, baseText.length)
      const prefix = Number(baseText.slice(0, prefixLength))
      const logBase = baseText.length - 1 + Math.log10(prefix / Math.pow(10, prefixLength - 1))
      const logValue = Number(exponentText) * logBase
      if (!Number.isFinite(logValue)) throw new Error('The digit count is too large to estimate safely.')
      const whole = Math.floor(logValue), digits = whole + 1
      const leading = Math.floor(Math.pow(10, logValue - whole + 14)).toString().padStart(15, '0').slice(0, 15)
      const digitLabel = Number.isSafeInteger(digits) ? digits.toLocaleString('en-US') : digits.toExponential(6)
      scope.postMessage({ id, result: ['Compact power result (full integer not generated).','Digits (estimated): ' + digitLabel,'First 15 digits (estimated): ' + leading,'Last 50 digits (exact): ' + tail.toString().padStart(50, '0')].join('\\n') })
      return
    }
    if (type === 'world-chunk') {
      const cx = (Math.random() - .5) * 90, cz = (Math.random() - .5) * 90
      const trees = Array.from({ length: 5 + Math.floor(Math.random() * 5) }, () => ({ x: cx + (Math.random() - .5) * 18, z: cz + (Math.random() - .5) * 18, h: 1 + Math.random() * 5, crown: .8 + Math.random() * 1.4, leaf: Math.random() < .7 }))
      const ruins = Array.from({ length: 2 }, () => ({ x: cx + (Math.random() - .5) * 14, z: cz + (Math.random() - .5) * 14, w: 2 + Math.random() * 3, h: 1 + Math.random() * 2, rotation: Math.random() * Math.PI }))
      scope.postMessage({ id, result: { cx, cz, tone: Math.floor(Math.random() * 5), trees, ruins } })
      return
    }
    throw new Error('Unknown background task.')
  } catch (error: any) { scope.postMessage({ id, error: String(error?.message || error) }) }
}
