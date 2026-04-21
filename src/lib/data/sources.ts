import type { PracticeField } from './documents';

export type SourceKind = 'primary' | 'pole';

export type Source = {
	id: string;
	name: string;
	shortName: string;
	description: string;
	kind: SourceKind;
	poles: PracticeField[];
	url: string;
};

export const sources: Source[] = [
	{
		id: 'legifrance',
		name: 'Légifrance',
		shortName: 'Légifrance',
		description: 'Codes, lois consolidées, jurisprudence et Journal Officiel — DILA.',
		kind: 'primary',
		poles: ['Corporate', 'IP/IT', 'Contentieux', 'Conformité', 'Support'],
		url: 'https://www.legifrance.gouv.fr'
	},
	{
		id: 'journal-officiel',
		name: 'Journal Officiel — Lois et décrets',
		shortName: 'JO',
		description: 'Publication quotidienne des textes législatifs et réglementaires.',
		kind: 'primary',
		poles: ['Corporate', 'IP/IT', 'Contentieux', 'Conformité', 'Support'],
		url: 'https://www.legifrance.gouv.fr/jorf'
	},
	{
		id: 'eur-lex',
		name: 'EUR-Lex',
		shortName: 'EUR-Lex',
		description: 'Droit de l\'Union européenne, jurisprudence CJUE, directives et règlements.',
		kind: 'primary',
		poles: ['Corporate', 'IP/IT', 'Conformité'],
		url: 'https://eur-lex.europa.eu'
	},
	{
		id: 'judilibre',
		name: 'Judilibre',
		shortName: 'Judilibre',
		description: 'Décisions de la Cour de cassation et du Conseil d\'État, accès libre.',
		kind: 'primary',
		poles: ['Contentieux', 'Corporate', 'IP/IT'],
		url: 'https://www.courdecassation.fr/recherche-judilibre'
	},
	{
		id: 'bofip',
		name: 'BOFiP — Impôts',
		shortName: 'BOFiP',
		description: 'Bulletin officiel des finances publiques, doctrine fiscale.',
		kind: 'primary',
		poles: ['Corporate', 'Conformité'],
		url: 'https://bofip.impots.gouv.fr'
	},

	{
		id: 'amf',
		name: 'Autorité des marchés financiers',
		shortName: 'AMF',
		description: 'Décisions, sanctions et guidance pour les sociétés cotées et gestion d\'actifs.',
		kind: 'pole',
		poles: ['Corporate'],
		url: 'https://www.amf-france.org'
	},
	{
		id: 'cnil',
		name: 'Commission nationale de l\'informatique et des libertés',
		shortName: 'CNIL',
		description: 'Délibérations, lignes directrices et sanctions RGPD.',
		kind: 'pole',
		poles: ['IP/IT'],
		url: 'https://www.cnil.fr'
	},
	{
		id: 'inpi',
		name: 'Institut national de la propriété industrielle',
		shortName: 'INPI',
		description: 'Dépôts, oppositions et contentieux en propriété industrielle.',
		kind: 'pole',
		poles: ['IP/IT'],
		url: 'https://www.inpi.fr'
	},
	{
		id: 'arcom',
		name: 'Autorité de régulation de la communication audiovisuelle et numérique',
		shortName: 'ARCOM',
		description: 'Régulation des services numériques, DSA, plateformes.',
		kind: 'pole',
		poles: ['IP/IT'],
		url: 'https://www.arcom.fr'
	},
	{
		id: 'ca-paris',
		name: 'Cour d\'appel de Paris',
		shortName: 'CA Paris',
		description: 'Arrêts récents, sélection éditoriale et communiqués de presse.',
		kind: 'pole',
		poles: ['Contentieux'],
		url: 'https://www.cours-appel.justice.fr/paris'
	},
	{
		id: 'conseil-etat',
		name: 'Conseil d\'État',
		shortName: 'Conseil d\'État',
		description: 'Décisions contentieuses et consultatives, avis au gouvernement.',
		kind: 'pole',
		poles: ['Contentieux', 'Conformité'],
		url: 'https://www.conseil-etat.fr'
	},
	{
		id: 'afa',
		name: 'Agence française anticorruption',
		shortName: 'AFA',
		description: 'Loi Sapin II, cartographie des risques, contrôles et sanctions.',
		kind: 'pole',
		poles: ['Conformité'],
		url: 'https://www.agence-francaise-anticorruption.gouv.fr'
	},
	{
		id: 'tracfin',
		name: 'TRACFIN',
		shortName: 'TRACFIN',
		description: 'Lutte contre le blanchiment et le financement du terrorisme (LCB-FT).',
		kind: 'pole',
		poles: ['Conformité'],
		url: 'https://www.economie.gouv.fr/tracfin'
	},
	{
		id: 'cnb',
		name: 'Conseil National des Barreaux',
		shortName: 'CNB',
		description: 'Déontologie, textes professionnels et actualités de la profession.',
		kind: 'pole',
		poles: ['Support'],
		url: 'https://www.cnb.avocat.fr'
	},
	{
		id: 'ordre-paris',
		name: 'Ordre des avocats de Paris',
		shortName: 'Ordre de Paris',
		description: 'Communications du barreau de Paris, usages et règles locales.',
		kind: 'pole',
		poles: ['Support'],
		url: 'https://www.avocatparis.org'
	}
];

export function sourceById(id: string): Source | undefined {
	return sources.find((s) => s.id === id);
}
