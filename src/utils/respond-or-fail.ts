export async function respondOrFail(
  request: Request,
  respond: () => Response | Promise<Response>,
  report: (error: unknown) => void,
) {
  try {
    return await respond()
  } catch (error) {
    if (!request.signal.aborted) {
      console.error(error)
      report(error)
    }

    return new Response('Internal server error', {
      status: 500,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  }
}
