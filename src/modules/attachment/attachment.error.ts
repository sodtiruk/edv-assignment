import createError from '@fastify/error'

export const AttachmentNotFound = createError('ATTACHMENT_NOT_FOUND', 'Attachment not found', 404)
export const AttachmentInvalidType = createError('ATTACHMENT_INVALID_TYPE', 'Only JPEG and PNG images are allowed', 400)
export const AttachmentTooLarge = createError('ATTACHMENT_TOO_LARGE', 'File size exceeds the allowed limit', 400)
export const AttachmentEmpty = createError('ATTACHMENT_EMPTY', 'Uploaded file is empty', 400)