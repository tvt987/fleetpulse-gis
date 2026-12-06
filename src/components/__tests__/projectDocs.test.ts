import { describe, expect, it } from 'vitest';
import {
  PROJECT_DOCS,
  extractDocHeadings,
  parseInlineTokens,
  parseMarkdownBlocks,
  sanitizeHref,
  slugifyHeading,
} from '../../docs/projectDocsCatalog';

const FORBIDDEN_EMOJI_OR_DINGBAT_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const RAW_HTML_TAG_RE = /<(script|iframe|object|embed|style|img|svg|div|span|a|form|input)\b/i;

describe('Wave 18 Project Documentation Dossier & Pure-JSX Parser', () => {
  it('loads all 4 standalone markdown docs non-empty with exact filenames and sequential indices', () => {
    expect(PROJECT_DOCS).toHaveLength(4);
    expect(PROJECT_DOCS.map((d) => d.filename)).toEqual([
      'docs/01-project-overview.md',
      'docs/02-user-guide.md',
      'docs/03-tech-architecture.md',
      'docs/04-engineering-skills.md',
    ]);

    PROJECT_DOCS.forEach((doc, idx) => {
      expect(doc.index).toBe(idx);
      expect(doc.markdown.trim().length).toBeGreaterThan(2000);
      expect(doc.tabLabelVi.length).toBeGreaterThan(4);
      expect(doc.tabLabelEn.length).toBeGreaterThan(4);
    });
  });

  it('contains factual codebase-grounded sections across all 4 bilingual documents', () => {
    const [overview, guide, arch, skills] = PROJECT_DOCS;

    expect(overview.markdown).toContain('Song Than');
    expect(overview.markdown).toContain('Clarke-Wright');
    expect(overview.markdown).toContain('Living World');
    expect(overview.markdown).toContain('Landmark 81');

    expect(guide.markdown).toContain('Peak Dispatch');
    expect(guide.markdown).toContain('Monsoon Reroute');
    expect(guide.markdown).toContain('Green Wave');
    expect(guide.markdown).toContain('Drone Drop');
    expect(guide.markdown).toContain('2D GIS Sync');

    expect(arch.markdown).toContain('19.1.0');
    expect(arch.markdown).toContain('0.187.0');
    expect(arch.markdown).toContain('.NET 10');
    expect(arch.markdown).toContain('WaterFresnelGLSL');
    expect(arch.markdown).toContain('tvt:pause-bg-webgl');
    expect(arch.markdown).toContain('balanced-swiftshader');

    expect(skills.markdown).toContain('golden_vectors.json');
    expect(skills.markdown).toContain('StudioStageRuntime');
    expect(skills.markdown).toContain('OWASP');
  });

  it('extracts unique Quick Section Jump TOC headings and parses rich Markdown structures cleanly', () => {
    for (const doc of PROJECT_DOCS) {
      const headings = extractDocHeadings(doc.markdown);
      expect(headings.length).toBeGreaterThanOrEqual(4);
      const uniqueIds = new Set(headings.map((h) => h.id));
      expect(uniqueIds.size).toBe(headings.length);

      const blocks = parseMarkdownBlocks(doc.markdown);
      expect(blocks.some((b) => b.kind === 'heading' && b.level === 1)).toBe(true);
      expect(blocks.some((b) => b.kind === 'table')).toBe(true);
    }

    const archBlocks = parseMarkdownBlocks(PROJECT_DOCS[2].markdown);
    expect(archBlocks.some((b) => b.kind === 'code')).toBe(true);
    expect(archBlocks.some((b) => b.kind === 'blockquote')).toBe(true);
  });

  it('contains zero raw HTML tags, zero XSS vectors, and zero forbidden emojis or dingbats', () => {
    for (const doc of PROJECT_DOCS) {
      expect(FORBIDDEN_EMOJI_OR_DINGBAT_RE.test(doc.markdown)).toBe(false);
      expect(FORBIDDEN_EMOJI_OR_DINGBAT_RE.test(doc.tabLabelVi)).toBe(false);
      expect(FORBIDDEN_EMOJI_OR_DINGBAT_RE.test(doc.tabLabelEn)).toBe(false);
      expect(FORBIDDEN_EMOJI_OR_DINGBAT_RE.test(doc.subtitleVi)).toBe(false);
      expect(FORBIDDEN_EMOJI_OR_DINGBAT_RE.test(doc.subtitleEn)).toBe(false);

      expect(RAW_HTML_TAG_RE.test(doc.markdown)).toBe(false);
      expect(doc.markdown.toLowerCase()).not.toContain('javascript:');
      expect(doc.markdown.toLowerCase()).not.toContain('onerror=');
      expect(doc.markdown.toLowerCase()).not.toContain('onload=');
    }
  });

  it('sanitizes markdown links and tokenizes inline bold, italic, code, and safe URLs without HTML injection', () => {
    expect(sanitizeHref('https://tvt987.github.io/fleetpulse-gis/')).toBe(
      'https://tvt987.github.io/fleetpulse-gis/',
    );
    expect(sanitizeHref('#section-1')).toBe('#section-1');
    expect(sanitizeHref('./docs/openapi.yaml')).toBe('./docs/openapi.yaml');
    expect(sanitizeHref('javascript:alert(1)')).toBeNull();
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBeNull();

    const tokens = parseInlineTokens(
      'Use **CVRP** with `2-Opt`, *Newton ODE*, [Safe](https://example.com), and [Blocked](javascript:evil())',
    );
    expect(tokens).toContainEqual({ kind: 'bold', value: 'CVRP' });
    expect(tokens).toContainEqual({ kind: 'code', value: '2-Opt' });
    expect(tokens).toContainEqual({ kind: 'italic', value: 'Newton ODE' });
    expect(tokens).toContainEqual({
      kind: 'link',
      label: 'Safe',
      href: 'https://example.com',
    });
    expect(tokens).toContainEqual({ kind: 'text', value: 'Blocked' });

    expect(slugifyHeading('1. Tổng Quan & Bối Cảnh / Overview')).toBe(
      '1-tong-quan-boi-canh-overview',
    );
  });
});
