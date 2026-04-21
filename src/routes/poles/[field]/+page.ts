import { error } from '@sveltejs/kit';
import { documents, FIELD_BY_SLUG } from '$lib/data/documents';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const field = FIELD_BY_SLUG[params.field];
	if (!field) throw error(404, 'Pôle introuvable');
	const filtered = documents.filter((d) => d.field === field);
	return { field, documents: filtered };
};
