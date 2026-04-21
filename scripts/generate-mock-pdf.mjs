import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const out = 'static/mock.pdf';

const PARAGRAPHS = [
	"ENTRE LES SOUSSIGNÉS : La société dont les références figurent en en-tête du présent acte, représentée aux fins des présentes par son représentant légal dûment habilité, ci-après dénommée « la Partie », d'une part,",
	"ET : L'ensemble des cocontractants mentionnés en annexe A du présent document, agissant tant en leur nom personnel qu'en qualité de représentants des entités qu'ils contrôlent directement ou indirectement, ci-après collectivement dénommés « les Parties », d'autre part,",
	"IL A ÉTÉ PRÉALABLEMENT EXPOSÉ CE QUI SUIT : Les Parties se sont rapprochées dans le cadre d'une opération visant à formaliser leurs relations contractuelles et à définir de manière exhaustive leurs droits et obligations respectifs pour la durée des présentes.",
	"ARTICLE 1 — OBJET. Le présent acte a pour objet de définir les conditions dans lesquelles les Parties conviennent de collaborer, en fixant les modalités juridiques, financières et opérationnelles applicables à l'ensemble des prestations et engagements réciproques qui en découlent.",
	"ARTICLE 2 — DURÉE. Le présent acte est conclu pour une durée de trente-six (36) mois à compter de sa date d'entrée en vigueur, renouvelable par tacite reconduction pour des périodes successives de douze (12) mois, sauf dénonciation notifiée par lettre recommandée avec avis de réception trois (3) mois au moins avant l'échéance.",
	"ARTICLE 3 — OBLIGATIONS DES PARTIES. Chacune des Parties s'engage à exécuter les obligations mises à sa charge avec diligence, loyauté et bonne foi, dans le respect des usages professionnels applicables à son secteur d'activité et des dispositions législatives et réglementaires en vigueur.",
	"ARTICLE 4 — CONFIDENTIALITÉ. Les Parties s'engagent réciproquement à préserver le caractère confidentiel de l'ensemble des informations, documents et données dont elles pourraient avoir connaissance à l'occasion de l'exécution des présentes. Cette obligation de confidentialité survivra pendant une durée de cinq (5) années à compter de la cessation des relations contractuelles.",
	"ARTICLE 5 — RESPONSABILITÉ. La responsabilité de chacune des Parties ne pourra être engagée qu'à raison des dommages directs et prévisibles résultant d'un manquement à ses obligations contractuelles. En aucun cas, une Partie ne pourra être tenue pour responsable des dommages indirects, consécutifs ou immatériels subis par l'autre Partie.",
	"ARTICLE 6 — FORCE MAJEURE. Aucune des Parties ne pourra voir sa responsabilité engagée en cas d'inexécution ou de retard dans l'exécution de ses obligations résultant d'un événement de force majeure au sens de l'article 1218 du Code civil. La Partie invoquant un tel événement devra en notifier l'autre Partie dans les meilleurs délais.",
	"ARTICLE 7 — DROIT APPLICABLE ET JURIDICTION COMPÉTENTE. Le présent acte est soumis au droit français. Tout différend relatif à sa validité, son interprétation ou son exécution, et qui n'aurait pu être résolu par voie amiable, sera soumis à la compétence exclusive du Tribunal judiciaire de Paris, nonobstant pluralité de défendeurs ou appel en garantie.",
	"FAIT À PARIS, en autant d'exemplaires originaux que de Parties, chacune reconnaissant avoir reçu le sien après lecture et acceptation de l'intégralité des clauses et conditions qui précèdent, librement consenties.",
	"ANNEXE A — Liste des cocontractants et représentants habilités. ANNEXE B — Cahier des charges technique. ANNEXE C — Grille tarifaire applicable. ANNEXE D — Modèle de bon de commande. ANNEXE E — Convention de niveau de service (SLA)."
];

const PAGES = 8;
const A4 = [595.28, 841.89];
const MARGIN = 64;
const LEADING = 14;

function wrap(text, font, size, maxWidth) {
	const words = text.split(/\s+/);
	const lines = [];
	let line = '';
	for (const w of words) {
		const candidate = line ? line + ' ' + w : w;
		if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
			lines.push(line);
			line = w;
		} else {
			line = candidate;
		}
	}
	if (line) lines.push(line);
	return lines;
}

const doc = await PDFDocument.create();
doc.setTitle('Lexia — Document type (placeholder)');
doc.setAuthor('Cabinet Lexia');
doc.setSubject('Exemple de document juridique');

const serif = await doc.embedFont(StandardFonts.TimesRoman);
const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
const serifItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);

const maxWidth = A4[0] - MARGIN * 2;

for (let p = 0; p < PAGES; p++) {
	const page = doc.addPage(A4);
	const { width, height } = page.getSize();

	page.drawText('CABINET LEXIA', {
		x: MARGIN,
		y: height - 42,
		size: 9,
		font: serifBold,
		color: rgb(0.3, 0.3, 0.3)
	});
	page.drawText('Document confidentiel — usage interne', {
		x: MARGIN,
		y: height - 54,
		size: 8,
		font: serifItalic,
		color: rgb(0.45, 0.45, 0.45)
	});
	page.drawLine({
		start: { x: MARGIN, y: height - 64 },
		end: { x: width - MARGIN, y: height - 64 },
		thickness: 0.5,
		color: rgb(0.75, 0.75, 0.75)
	});

	if (p === 0) {
		page.drawText('ACTE SOUS SEING PRIVÉ', {
			x: MARGIN,
			y: height - 130,
			size: 20,
			font: serifBold,
			color: rgb(0.06, 0.09, 0.16)
		});
		page.drawText('Exemplaire de démonstration — texte sans valeur juridique', {
			x: MARGIN,
			y: height - 150,
			size: 10,
			font: serifItalic,
			color: rgb(0.4, 0.4, 0.4)
		});
	}

	let y = p === 0 ? height - 200 : height - 100;
	const size = 11;
	const paras = PARAGRAPHS.slice(
		(p * 2) % PARAGRAPHS.length,
		((p * 2) % PARAGRAPHS.length) + 4
	);

	for (const para of paras) {
		const lines = wrap(para, serif, size, maxWidth);
		for (const line of lines) {
			if (y < MARGIN + 40) break;
			page.drawText(line, {
				x: MARGIN,
				y,
				size,
				font: serif,
				color: rgb(0.1, 0.13, 0.2)
			});
			y -= LEADING;
		}
		y -= 8;
	}

	page.drawLine({
		start: { x: MARGIN, y: 50 },
		end: { x: width - MARGIN, y: 50 },
		thickness: 0.5,
		color: rgb(0.75, 0.75, 0.75)
	});
	page.drawText(`Page ${p + 1} / ${PAGES}`, {
		x: width - MARGIN - 60,
		y: 36,
		size: 9,
		font: serif,
		color: rgb(0.45, 0.45, 0.45)
	});
	page.drawText('Cabinet Lexia · 12 rue de la Paix · 75002 Paris', {
		x: MARGIN,
		y: 36,
		size: 8,
		font: serifItalic,
		color: rgb(0.5, 0.5, 0.5)
	});
}

const bytes = await doc.save();
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, bytes);
console.log(`Wrote ${out} (${bytes.length} bytes, ${PAGES} pages)`);
