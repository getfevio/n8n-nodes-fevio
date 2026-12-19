import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes } from 'n8n-workflow';

export const BASE_URLS: Record<string, string> = {
	uk: 'https://www.fevio.co.uk/api/v1',
	ro: 'https://www.fevio.ro/api/v1',
	co: 'https://www.fevio.co/api/v1',
};

export class Fevio implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Fevio',
		name: 'fevio',
		icon: 'file:../../icons/fevio.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Company data for the UK, Romania and Europe from Fevio',
		defaults: { name: 'Fevio' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'fevioApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Get Company', value: 'get', action: 'Get a company', description: 'Register profile of one company' },
					{ name: 'Search Companies', value: 'search', action: 'Search companies', description: 'Search by name or number' },
				],
				default: 'get',
			},
			{
				displayName: 'Company Number',
				name: 'number',
				type: 'string',
				required: true,
				default: '',
				placeholder: '00445790',
				description: 'UK company number, Romanian CUI, or cc:ID on fevio.co (for example ro:1590082)',
				displayOptions: { show: { operation: ['get'] } },
			},
			{
				displayName: 'Query',
				name: 'q',
				type: 'string',
				required: true,
				default: '',
				description: 'Company name or number, at least 2 characters',
				displayOptions: { show: { operation: ['search'] } },
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { operation: ['search'] } },
				options: [
					{ displayName: 'Page', name: 'page', type: 'number', default: 1, typeOptions: { minValue: 1 } },
					{ displayName: 'Per Page', name: 'per_page', type: 'number', default: 10, typeOptions: { minValue: 1, maxValue: 25 } },
					{ displayName: 'Status', name: 'status', type: 'string', default: '', description: 'UK and fevio.co: active or dissolved. Romania: activ, radiat or insolvent.' },
					{ displayName: 'Country (Fevio.co)', name: 'country', type: 'string', default: '', description: 'Country code from GET /countries, for example ro or lv. fevio.co only.' },
					{ displayName: 'County (Fevio.ro)', name: 'judet', type: 'string', default: '', description: 'Romanian county with diacritics, for example Bacău. fevio.ro only.' },
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const creds = await this.getCredentials('fevioApi');
		const baseURL = BASE_URLS[creds.site as string] ?? BASE_URLS.uk;
		const out: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const operation = this.getNodeParameter('operation', i) as string;
			try {
				let url = '/companies/search';
				let qs: IDataObject = {};
				if (operation === 'get') {
					const number = (this.getNodeParameter('number', i) as string).trim();
					url = `/companies/${encodeURIComponent(number).replace(/%3A/gi, ':')}`;
				} else {
					const options = this.getNodeParameter('options', i, {}) as IDataObject;
					qs = { q: this.getNodeParameter('q', i) as string };
					for (const [k, v] of Object.entries(options)) if (v !== '' && v !== undefined) qs[k] = v;
				}
				const response = await this.helpers.httpRequestWithAuthentication.call(this, 'fevioApi', {
					method: 'GET',
					baseURL,
					url,
					qs,
					json: true,
				});
				out.push({ json: response as IDataObject, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					out.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as never, { itemIndex: i });
			}
		}
		return [out];
	}
}
