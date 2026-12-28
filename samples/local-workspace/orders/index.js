let ticks = 0;
const json = (body) => ({ statusCode: 200, body: JSON.stringify(body) });
exports.handler = async (input) => {
  const event = Buffer.isBuffer(input) ? JSON.parse(input.toString()) : input;
  if (event.triggerName === 'heartbeat') return ++ticks;
  if (event.path === '/health') return json({ service: 'orders', ticks });
  if (event.path !== '/orders' || event.httpMethod !== 'POST') return { statusCode: 404, body: '' };
  const response = await fetch(process.env.INVENTORY_URL + '/reserve', {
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
  return json({ ...data, hops: ['orders', ...hops] });
};
