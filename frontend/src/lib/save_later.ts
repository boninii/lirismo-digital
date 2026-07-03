export function getSaveLaterStorageKey(user_id: string | null | undefined): string | null {

  if (!user_id) {

    return null

  }

  return `lirismo_save_later::${user_id}`

}
