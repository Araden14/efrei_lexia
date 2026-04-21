import { error } from '@sveltejs/kit';
import { documents } from '$lib/data/documents';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const document = documents.find((d) => d.id === params.id);
	if (!document) throw error(404, 'Document introuvable');
	return { document, pdfSrc: '/mock.pdf' };
};
