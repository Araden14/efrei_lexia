export type PracticeField =
	| 'Corporate'
	| 'IP/IT'
	| 'Contentieux'
	| 'Conformité'
	| 'Support';

export const FIELD_SLUGS: Record<PracticeField, string> = {
	Corporate: 'corporate',
	'IP/IT': 'ip-it',
	Contentieux: 'contentieux',
	Conformité: 'conformite',
	Support: 'support'
};

export const FIELD_BY_SLUG: Record<string, PracticeField> = Object.fromEntries(
	Object.entries(FIELD_SLUGS).map(([field, slug]) => [slug, field as PracticeField])
);

export type RiskLevel = 1 | 2 | 3 | 4;

export type Collaborator = {
	id: string;
	name: string;
	role: string;
	photo: string;
};

export type LegalDocument = {
	id: string;
	title: string;
	field: PracticeField;
	typology: string;
	risk: RiskLevel;
	updatedAt: string;
	pages: number;
	preview: string;
	collaborators: Collaborator[];
};

const portrait = (seed: string) => `https://i.pravatar.cc/120?img=${seed}`;

export const team: Record<string, Collaborator> = {
	camille: { id: 'camille', name: 'Camille Arnaud', role: 'Associée — Corporate', photo: portrait('47') },
	julien: { id: 'julien', name: 'Julien Moreau', role: 'Counsel — M&A', photo: portrait('12') },
	lea: { id: 'lea', name: 'Léa Benhamou', role: 'Collaboratrice senior', photo: portrait('5') },
	hugo: { id: 'hugo', name: 'Hugo Delacroix', role: 'Collaborateur — IP/IT', photo: portrait('33') },
	sofia: { id: 'sofia', name: 'Sofia Lanzi', role: 'Associée — IP/IT', photo: portrait('49') },
	mathieu: { id: 'mathieu', name: 'Mathieu Perrin', role: 'DPO externalisé', photo: portrait('14') },
	ines: { id: 'ines', name: 'Inès Vasseur', role: 'Avocate — Contentieux', photo: portrait('16') },
	thibault: { id: 'thibault', name: 'Thibault Roche', role: 'Associé — Contentieux', photo: portrait('51') },
	amina: { id: 'amina', name: 'Amina Kessler', role: 'Collaboratrice', photo: portrait('45') },
	pauline: { id: 'pauline', name: 'Pauline Fauré', role: 'Responsable conformité', photo: portrait('44') },
	olivier: { id: 'olivier', name: 'Olivier Nguyen', role: 'Counsel — Compliance', photo: portrait('60') },
	rania: { id: 'rania', name: 'Rania El-Amrani', role: 'Juriste', photo: portrait('20') },
	clement: { id: 'clement', name: 'Clément Dupuis', role: 'Paralegal', photo: portrait('13') },
	elena: { id: 'elena', name: 'Elena Marchetti', role: 'Office manager', photo: portrait('9') },
	gabriel: { id: 'gabriel', name: 'Gabriel Royer', role: 'Facturation', photo: portrait('52') }
};

const t = team;

export const documents: LegalDocument[] = [
	{
		id: 'doc-001',
		title: "Pacte d'actionnaires — Nova Holding SAS",
		field: 'Corporate',
		typology: 'Pacte extra-statutaire',
		risk: 3,
		updatedAt: '2026-04-14',
		pages: 42,
		preview:
			"ENTRE LES SOUSSIGNÉS : La société NOVA HOLDING, société par actions simplifiée au capital de 1.500.000 €, dont le siège social est sis 12 rue de la Paix, 75002 Paris… Les parties conviennent des stipulations ci-après relatives à la gouvernance, aux transferts de titres, et aux engagements de non-concurrence…",
		collaborators: [t.camille, t.julien, t.lea]
	},
	{
		id: 'doc-002',
		title: 'Protocole de cession de titres — Projet Atlas',
		field: 'Corporate',
		typology: 'SPA / Share Purchase Agreement',
		risk: 4,
		updatedAt: '2026-04-18',
		pages: 87,
		preview:
			"Share Purchase Agreement entered into on this 18th day of April 2026, by and between the Sellers and the Purchaser, in respect of 100% of the share capital of Atlas Industries SAS. Representations and warranties, indemnification cap set at 20% of the purchase price…",
		collaborators: [t.camille, t.julien, t.lea, t.clement, t.rania]
	},
	{
		id: 'doc-003',
		title: "Procès-verbal d'AGE — Augmentation de capital",
		field: 'Corporate',
		typology: 'Acte de société',
		risk: 2,
		updatedAt: '2026-03-30',
		pages: 11,
		preview:
			"L'an deux mille vingt-six, le trente mars, à dix heures, les actionnaires de la société se sont réunis en assemblée générale extraordinaire sur convocation du président. L'assemblée a décidé d'augmenter le capital social d'un montant nominal de 500.000 €…",
		collaborators: [t.julien, t.clement]
	},
	{
		id: 'doc-004',
		title: 'Contrat de licence logicielle — SaaS Entreprise',
		field: 'IP/IT',
		typology: 'Licence SaaS B2B',
		risk: 3,
		updatedAt: '2026-04-12',
		pages: 28,
		preview:
			"Le présent contrat a pour objet de définir les conditions dans lesquelles le Concédant accorde au Client un droit d'utilisation non exclusif, non transférable et non cessible de la Solution, accessible en mode SaaS. Le Client s'engage à respecter les limites d'utilisation…",
		collaborators: [t.sofia, t.hugo, t.mathieu]
	},
	{
		id: 'doc-005',
		title: "Accord de cession de droits d'auteur",
		field: 'IP/IT',
		typology: 'Cession PI',
		risk: 2,
		updatedAt: '2026-04-02',
		pages: 9,
		preview:
			"Le Cédant déclare être l'auteur exclusif de l'œuvre ci-après désignée et cède au Cessionnaire, à titre exclusif, pour le monde entier et pour la durée légale des droits d'auteur, les droits patrimoniaux de reproduction, représentation, adaptation…",
		collaborators: [t.hugo, t.sofia]
	},
	{
		id: 'doc-006',
		title: 'DPA — Traitement de données personnelles',
		field: 'IP/IT',
		typology: 'Data Processing Agreement',
		risk: 4,
		updatedAt: '2026-04-20',
		pages: 34,
		preview:
			"Data Processing Agreement conclu en application de l'article 28 du RGPD. Le Sous-traitant s'engage à ne traiter les données à caractère personnel que sur instruction documentée du Responsable de traitement. Transferts hors UE soumis aux CCT de la Commission européenne…",
		collaborators: [t.mathieu, t.sofia, t.hugo, t.pauline]
	},
	{
		id: 'doc-007',
		title: 'Assignation devant le Tribunal de commerce de Paris',
		field: 'Contentieux',
		typology: 'Acte introductif d\'instance',
		risk: 4,
		updatedAt: '2026-04-16',
		pages: 23,
		preview:
			"PAR CES MOTIFS, plaise au Tribunal : condamner la société défenderesse à verser à la requérante la somme de 2.450.000 € à titre de dommages et intérêts en réparation du préjudice subi du fait de la rupture brutale des relations commerciales établies…",
		collaborators: [t.thibault, t.ines, t.amina, t.clement]
	},
	{
		id: 'doc-008',
		title: 'Conclusions en défense — Dossier Vermeil',
		field: 'Contentieux',
		typology: 'Écritures judiciaires',
		risk: 3,
		updatedAt: '2026-04-10',
		pages: 56,
		preview:
			"Il sera démontré, en premier lieu, que les demandes adverses se heurtent à la prescription quinquennale de l'article 2224 du Code civil ; en second lieu, que la responsabilité contractuelle invoquée n'est pas caractérisée faute de manquement imputable…",
		collaborators: [t.ines, t.thibault, t.amina]
	},
	{
		id: 'doc-009',
		title: 'Mise en demeure — Recouvrement facture impayée',
		field: 'Contentieux',
		typology: 'Mise en demeure',
		risk: 1,
		updatedAt: '2026-04-19',
		pages: 3,
		preview:
			"Par la présente, agissant au nom et pour le compte de notre cliente, nous vous mettons en demeure de procéder, dans un délai de huit (8) jours à compter de la réception des présentes, au règlement de la somme de 48.750 € TTC restant due…",
		collaborators: [t.amina]
	},
	{
		id: 'doc-010',
		title: "Cartographie des risques de corruption — Loi Sapin II",
		field: 'Conformité',
		typology: 'Cartographie des risques',
		risk: 4,
		updatedAt: '2026-03-22',
		pages: 64,
		preview:
			"Conformément aux obligations issues de l'article 17 de la loi n° 2016-1691 du 9 décembre 2016, la présente cartographie identifie, analyse et hiérarchise les risques d'exposition à des sollicitations externes aux fins de corruption…",
		collaborators: [t.pauline, t.olivier, t.rania, t.mathieu]
	},
	{
		id: 'doc-011',
		title: 'Politique anti-blanchiment (LCB-FT)',
		field: 'Conformité',
		typology: 'Politique interne',
		risk: 3,
		updatedAt: '2026-04-05',
		pages: 19,
		preview:
			"La présente politique définit le dispositif interne de lutte contre le blanchiment de capitaux et le financement du terrorisme. Elle s'applique à l'ensemble des collaborateurs et prévoit les diligences de vigilance à l'égard de la clientèle (KYC)…",
		collaborators: [t.olivier, t.pauline, t.rania]
	},
	{
		id: 'doc-012',
		title: 'Registre des activités de traitement (RGPD art. 30)',
		field: 'Conformité',
		typology: 'Registre RGPD',
		risk: 2,
		updatedAt: '2026-04-08',
		pages: 15,
		preview:
			"Le présent registre recense l'ensemble des traitements de données à caractère personnel mis en œuvre par le responsable du traitement, leurs finalités, les catégories de personnes concernées, les destinataires et les durées de conservation applicables…",
		collaborators: [t.mathieu, t.pauline]
	},
	{
		id: 'doc-013',
		title: "Note d'honoraires — Dossier Lambert",
		field: 'Support',
		typology: 'Facturation interne',
		risk: 1,
		updatedAt: '2026-04-20',
		pages: 2,
		preview:
			"Note d'honoraires établie pour les diligences réalisées du 1er mars au 15 avril 2026 : rédaction du protocole transactionnel, participation aux réunions de négociation, échanges avec le conseil adverse, finalisation de l'accord signé le 14 avril…",
		collaborators: [t.gabriel, t.elena]
	},
	{
		id: 'doc-014',
		title: 'Convention d\'honoraires — Forfait annuel',
		field: 'Support',
		typology: 'Convention d\'honoraires',
		risk: 2,
		updatedAt: '2026-01-15',
		pages: 6,
		preview:
			"La présente convention est conclue en application de l'article 10 de la loi n° 71-1130 du 31 décembre 1971. Elle fixe les modalités de rémunération du Cabinet au titre des prestations récurrentes d'assistance juridique fournies au Client…",
		collaborators: [t.elena, t.camille, t.gabriel]
	},
	{
		id: 'doc-015',
		title: 'Modèle de courrier confraternel',
		field: 'Support',
		typology: 'Modèle / Template',
		risk: 1,
		updatedAt: '2025-11-03',
		pages: 1,
		preview:
			"Mon Cher Confrère, Je reviens vers vous dans le dossier cité en référence afin de vous communiquer, sous le bénéfice des règles déontologiques applicables aux correspondances entre avocats, les éléments suivants en vue d'une résolution amiable…",
		collaborators: [t.elena]
	}
];
