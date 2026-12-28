let calls = 0;
exports.handler = async (input) => {
  const event = Buffer.isBuffer(input) ? JSON.parse(input.toString()) : input;
  if (event.path !== '/price' || event.httpMethod !== 'POST') return { statusCode: 404, body: '' };
  const { id, quantity } = JSON.parse(event.body);
  return {
    statusCode: 200,
    body: JSON.stringify({
      id,
      price: quantity * 17,
      calls: ++calls,
      marker: process.env.MARKER,
      hops: ['pricing'],
    }),
  };
};
