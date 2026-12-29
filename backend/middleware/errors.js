export function notFound(req, res) {
  res.status(404).json({ message: 'This address does not exist.' })
}

// Express knows this is the error handler because it takes four arguments.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  const status = error.status >= 400 && error.status < 500 ? error.status : 500
  if (status === 500) console.error(error)
  res.status(status).json({
    message: status === 500 ? 'The server had a problem. Try again in a minute.' : 'This request could not be read.',
  })
}
