import { createClient } from '@supabase/supabase-js'

import { randomUUID } from 'crypto'

const supabase_url = process.env.SUPABASE_URL as string

const supabase_key = process.env.SUPABASE_KEY as string

const supabase_client = createClient(supabase_url, supabase_key)

interface UploadInput {

  filename: string

  mimetype: string

  file_buffer: Buffer

}

export async function uploadFileToStorage(input_data: UploadInput) {

  const file_extension = input_data.filename.split('.').pop()

  const unique_file_name = `${randomUUID()}.${file_extension}`

  const is_image = input_data.mimetype.startsWith('image/')

  const target_bucket = is_image ? 'images' : 'pdfs'

  const upload_response = await supabase_client.storage.from(target_bucket).upload(unique_file_name, input_data.file_buffer, {

    contentType: input_data.mimetype

  })

  if (upload_response.error) {

    return { ok: false as const, error: `Erro ao subir arquivo para o bucket ${target_bucket}.` }

  }

  const public_url_data = supabase_client.storage.from(target_bucket).getPublicUrl(unique_file_name)

  return { ok: true as const, file_url: public_url_data.data.publicUrl }

}
