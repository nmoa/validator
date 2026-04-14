export default (value) => {
  if (typeof value !== 'string') return ''
  return value.toUpperCase()
}
