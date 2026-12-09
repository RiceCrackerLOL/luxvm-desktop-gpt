type TaskMessage = { id: number; type: 'power-summary' | 'world-chunk'; payload: any }
const scope: any = self
scope.onmessage = (event: MessageEvent<TaskMessage>) => {
  const { id, type, payload } = event.data
  try {
    if (type === 'power-summary') {
      const baseText = String(payload.baseText), exponentText = String(payload.exponentText)
      const base = BigInt(baseText), exponent = BigInt(exponentText)
      if (base < 2n || exponent < 0n || exponent > 10n ** 30n) throw new Error('This exponent is outside the supported range.')

      // Exact final 100 digits using modular exponentiation; the full integer is never built.
      const modulus = 10n ** 100n
      let p = exponent, factor = base % modulus, tail = 1n
      while (p > 0n) { if (p & 1n) tail = (tail * factor) % modulus; factor = (factor * factor) % modulus; p >>= 1n }

      // Keep a 180-digit normalized significand while exponentiating by squaring.
      // This estimates the leading digits without allocating the full integer.
      const precision = 180
      const scale = 10n ** BigInt(precision - 1)
      const significantText = baseText.slice(0, precision).padEnd(precision, '0')
      const normalize = (value: bigint): bigint => value >= 10n * scale ? value / 10n : value
      let mantissa = BigInt(significantText)
      let leadingMantissa = scale
      let remaining = exponent
      while (remaining > 0n) {
        if (remaining & 1n) leadingMantissa = normalize((leadingMantissa * mantissa) / scale)
        remaining >>= 1n
        if (remaining > 0n) mantissa = normalize((mantissa * mantissa) / scale)
      }
      const leadingDigits = leadingMantissa.toString().padStart(precision, '0').slice(0, 100)

      const prefixLength = Math.min(16, baseText.length)
      const prefix = Number(baseText.slice(0, prefixLength))
      const logBase = baseText.length - 1 + Math.log10(prefix / Math.pow(10, prefixLength - 1))
      const logValue = Number(exponentText) * logBase
      if (!Number.isFinite(logValue)) throw new Error('The digit count is too large to estimate safely.')
      const whole = Math.floor(logValue), digits = whole + 1
      const digitLabel = Number.isSafeInteger(digits) ? digits.toLocaleString('en-US') : digits.toExponential(6)
      scope.postMessage({ id, result: [
        'Compact power result (full integer not generated).',
        'Digits (estimated): ' + digitLabel,
        'First 100 digits (high-precision estimate): ' + leadingDigits,
        'Last 100 digits (exact): ' + tail.toString().padStart(100, '0')
      ].join('\\n') })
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
