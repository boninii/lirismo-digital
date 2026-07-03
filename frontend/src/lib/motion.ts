export const motion_tokens = {

  duration_fast: 'var(--duration-fast)',

  duration_base: 'var(--duration-base)',

  duration_slow: 'var(--duration-slow)',

  ease_out_quart: 'var(--ease-out-quart)',

  ease_out_expo: 'var(--ease-out-expo)'

}

export function getStaggerDelay(index_value: number, base_step_ms: number = 80) {

  const safe_index = Math.max(0, index_value)

  return `${safe_index * base_step_ms}ms`

}
