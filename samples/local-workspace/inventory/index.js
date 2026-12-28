exports.handler = async (input) => {
  const event = Buffer.isBuffer(input) ? JSON.parse(input.toString()) : input;
  if (event.path !== '/reserve' || event.httpMethod !== 'POST')
    return { statusCode: 404, body: '' };
  const { id } = JSON.parse(event.body);
  if (!/^[\w-]+$/.test(id)) return { statusCode: 400, body: '' };
  const response = await fetch(process.env.PRICING_URL + '/price', {
    method: 'POST',
    body: event.body,
    headers: {
      'content-type': 'application/json',
      'x-si-parent-id': event.headers['x-si-parent-id'],
      'x-si-trace-id': event.headers['x-si-trace-id'],
    },
  });
  if (!response.ok) return { statusCode: 503, body: 'Unavailable' };
  const { hops, ...data } = await response.json();
  const key = process.env.STORAGE + '/orders/' + id;
  const existing = await fetch(key);
  await existing.arrayBuffer();
  if (existing.status === 404) {
    const write = await fetch(key, { method: 'PUT', body: JSON.stringify(data) });
    if (!write.ok) throw new Error('Write failed');
  } else if (!existing.ok) throw new Error('Read failed');
  return {
    statusCode: 200,
    body: JSON.stringify({
      ...data,
      created: existing.status === 404,
      hops: ['inventory', ...hops],
    }),
  };
};
