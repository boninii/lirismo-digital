export function maskPhoneBr(raw_value: string): string {

  const digits_only = raw_value.replace(/\D/g, '').slice(0, 11)

  if (digits_only.length === 0) {

    return ''

  }

  if (digits_only.length <= 2) {

    return `(${digits_only}`

  }

  if (digits_only.length <= 6) {

    return `(${digits_only.slice(0, 2)}) ${digits_only.slice(2)}`

  }

  if (digits_only.length <= 10) {

    return `(${digits_only.slice(0, 2)}) ${digits_only.slice(2, 6)}-${digits_only.slice(6)}`

  }

  return `(${digits_only.slice(0, 2)}) ${digits_only.slice(2, 7)}-${digits_only.slice(7)}`

}
