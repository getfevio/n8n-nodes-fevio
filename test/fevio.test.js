const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Fevio } = require('../dist/nodes/Fevio/Fevio.node.js');
const { FevioApi } = require('../dist/credentials/FevioApi.credentials.js');

function run(params, items = [{ json: {} }], site = 'uk', answer = { cost: 0.2, credits: 9.8, data: { name: 'TESCO PLC' } }) {
	const calls = [];
	const ctx = {
		getInputData: () => items,
		getCredentials: async () => ({ apiKey: 'hf_test', site }),
		getNodeParameter: (name, i, fallback) => (name in params ? params[name] : fallback),
		continueOnFail: () => false,
		getNode: () => ({ name: 'Fevio' }),
		helpers: {
			httpRequestWithAuthentication: async function (cred, opts) {
				calls.push({ cred, opts });
				return answer;
			},
		},
	};
	return new Fevio().execute.call(ctx).then((out) => ({ out, calls }));
}

test('get company', async () => {
	const { out, calls } = await run({ operation: 'get', number: ' 00445790 ' });
	assert.equal(calls[0].cred, 'fevioApi');
	assert.equal(calls[0].opts.baseURL, 'https://www.fevio.co.uk/api/v1');
	assert.equal(calls[0].opts.url, '/companies/00445790');
	assert.equal(out[0][0].json.data.name, 'TESCO PLC');
});

test('get company on fevio.co keeps cc:id', async () => {
	const { calls } = await run({ operation: 'get', number: 'ro:1590082' }, undefined, 'co');
	assert.equal(calls[0].opts.baseURL, 'https://www.fevio.co/api/v1');
	assert.equal(calls[0].opts.url, '/companies/ro:1590082');
});

test('search drops empty options', async () => {
	const { calls } = await run({ operation: 'search', q: 'dedeman', options: { judet: 'Bacău', country: '', per_page: 25 } }, undefined, 'ro');
	assert.equal(calls[0].opts.url, '/companies/search');
	assert.deepEqual(calls[0].opts.qs, { q: 'dedeman', judet: 'Bacău', per_page: 25 });
});

test('one request per item', async () => {
	const { out, calls } = await run({ operation: 'get', number: '00445790' }, [{ json: {} }, { json: {} }]);
	assert.equal(calls.length, 2);
	assert.equal(out[0].length, 2);
});

test('credentials send X-API-Key and test /credits', () => {
	const c = new FevioApi();
	assert.equal(c.authenticate.properties.headers['X-API-Key'], '={{$credentials.apiKey}}');
	assert.equal(c.test.request.url, '/credits');
});
