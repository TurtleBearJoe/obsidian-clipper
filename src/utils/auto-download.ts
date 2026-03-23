import { getDomain, sanitizeFileName } from './string-utils';

export interface AutoClipMetadata {
	markdown: string;
	title: string;
	url: string;
	author: string;
	description: string;
	published: string;
	site: string;
	domain: string;
	favicon: string;
	image: string;
	language: string;
	wordCount: number;
}

export function extractSldTld(url: string): string {
	const domain = getDomain(url);
	if (!domain) return 'unknown_site';
	return domain.replace(/\./g, '_');
}

function parseArticleDate(published: string): Date | null {
	if (!published) return null;
	const parsed = new Date(published);
	if (isNaN(parsed.getTime())) return null;
	return parsed;
}

export function buildFilePath(template: string, metadata: AutoClipMetadata): string {
	const articleDate = parseArticleDate(metadata.published) || new Date();
	const year = articleDate.getFullYear().toString();
	const month = String(articleDate.getMonth() + 1).padStart(2, '0');
	const day = String(articleDate.getDate()).padStart(2, '0');

	const sanitizedTitle = sanitizeFileName(metadata.title || 'untitled')
		.replace(/\s+/g, '_')
		.toLowerCase();

	const domain = extractSldTld(metadata.url);
	const author = sanitizeFileName(metadata.author || 'unknown').replace(/\s+/g, '_').toLowerCase();
	const site = sanitizeFileName(metadata.site || domain).replace(/\s+/g, '_').toLowerCase();

	let path = template
		.replace(/\{domain\}/g, domain)
		.replace(/\{year\}/g, year)
		.replace(/\{month\}/g, month)
		.replace(/\{day\}/g, day)
		.replace(/\{title\}/g, sanitizedTitle)
		.replace(/\{author\}/g, author)
		.replace(/\{site\}/g, site);

	// Ensure the path ends with .md
	if (!path.toLowerCase().endsWith('.md')) {
		path += '.md';
	}

	return path;
}

export function buildAutoDownloadContent(metadata: AutoClipMetadata): string {
	const clippedDate = new Date().toISOString();
	const lines: string[] = ['---'];

	lines.push(`title: "${escapeYaml(metadata.title || '')}"`);
	lines.push(`url: "${escapeYaml(metadata.url || '')}"`);

	if (metadata.author) {
		lines.push(`author: "${escapeYaml(metadata.author)}"`);
	}
	if (metadata.published) {
		lines.push(`published: "${escapeYaml(metadata.published)}"`);
	}
	if (metadata.description) {
		lines.push(`description: "${escapeYaml(metadata.description)}"`);
	}
	if (metadata.site) {
		lines.push(`site: "${escapeYaml(metadata.site)}"`);
	}
	if (metadata.language) {
		lines.push(`language: "${escapeYaml(metadata.language)}"`);
	}
	if (metadata.wordCount) {
		lines.push(`word_count: ${metadata.wordCount}`);
	}

	lines.push(`clipped: "${escapeYaml(clippedDate)}"`);
	lines.push('---');
	lines.push('');
	lines.push(metadata.markdown || '');

	return lines.join('\n');
}

function escapeYaml(value: string): string {
	return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}
