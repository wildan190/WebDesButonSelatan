export default defineEventHandler(async () => {
  return findBumdesList({ publishedOnly: true })
})
