import type { IAuthenticateGeneric, Icon, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class FevioApi implements ICredentialType {
	name = 'fevioApi';

	displayName = 'Fevio API';

	icon: Icon = 'file:../icons/fevio.svg';

	documentationUrl = 'https://docs.fevio.co.uk/authentication';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Create a key in your Fevio account under Account › API keys. It starts with hf_.',
		},
		{
			displayName: 'Site',
			name: 'site',
			type: 'options',
			options: [
				{ name: 'UK (fevio.co.uk)', value: 'uk' },
				{ name: 'Romania (fevio.ro)', value: 'ro' },
				{ name: 'Europe (fevio.co)', value: 'co' },
			],
			default: 'uk',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: { 'X-API-Key': '={{$credentials.apiKey}}' },
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL:
				'={{ {"uk": "https://www.fevio.co.uk", "ro": "https://www.fevio.ro", "co": "https://www.fevio.co"}[$credentials.site] }}/api/v1',
			url: '/credits',
			method: 'GET',
		},
	};
}
