import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { LanguageCode } from '../engines/types';
import {
  PROJECT_DOCS,
  extractDocHeadings,
  parseInlineTokens,
  parseMarkdownBlocks,
  type MarkdownBlock,
} from '../docs/projectDocsCatalog';
import { BookOpenIcon, CheckIcon, CopyIcon, XIcon } from './Icons';

export interface ProjectDocsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  initialTabIndex?: number;
}

function renderInlineJsx(text: string, keyPrefix: string): React.ReactNode {
  const tokens = parseInlineTokens(text);
  return tokens.map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (tok.kind) {
      case 'bold':
        return (
          <strong key={key} className="font-bold text-[#F8FAFC]">
            {tok.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic text-[#BAE6FD]">
            {tok.value}
          </em>
        );
      case 'code':
        return (
          <code
            key={key}
            className="font-mono-tech text-[11.5px] px-1.5 py-0.5 rounded bg-[#0B1F3A] border border-[#1E3A5F] text-[#7DD3FC]"
          >
            {tok.value}
          </code>
        );
      case 'link': {
        const isExternal = tok.href.startsWith('http://') || tok.href.startsWith('https://');
        return (
          <a
            key={key}
            href={tok.href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="text-[#38BDF8] underline decoration-[#38BDF8]/50 underline-offset-2 hover:text-[#7DD3FC]"
          >
            {tok.label}
          </a>
        );
      }
      case 'text':
      default:
        return <React.Fragment key={key}>{tok.value}</React.Fragment>;
    }
  });
}

function renderMarkdownBlock(block: MarkdownBlock, idx: number): React.ReactNode {
  const key = `md-blk-${idx}`;
  switch (block.kind) {
    case 'heading': {
      if (block.level === 1) {
        return (
          <h1
            key={key}
            id={block.id}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-[#F8FAFC] pb-2 border-b border-[#1E3A5F] mt-1 mb-3"
          >
            {renderInlineJsx(block.text, key)}
          </h1>
        );
      }
      if (block.level === 2) {
        return (
          <h2
            key={key}
            id={block.id}
            className="text-sm sm:text-[15px] font-extrabold tracking-tight text-[#38BDF8] mt-6 mb-2.5 pt-2 border-t border-[#1E3A5F]/60 scroll-mt-4"
          >
            {renderInlineJsx(block.text, key)}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3
            key={key}
            id={block.id}
            className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#2DD4BF] mt-4 mb-1.5"
          >
            {renderInlineJsx(block.text, key)}
          </h3>
        );
      }
      return (
        <h4
          key={key}
          id={block.id}
          className="text-xs font-bold text-[#E2E8F0] mt-3 mb-1"
        >
          {renderInlineJsx(block.text, key)}
        </h4>
      );
    }

    case 'paragraph':
      return (
        <p key={key} className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#CBD5E1] my-2">
          {renderInlineJsx(block.text, key)}
        </p>
      );

    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="my-3 pl-3.5 pr-3 py-2.5 rounded-r-lg border-l-[3px] border-[#0EA5E9] bg-[#0B1B33] text-[12px] leading-relaxed text-[#E2E8F0] space-y-1"
        >
          {block.lines.map((line, lIdx) => (
            <p key={`${key}-q-${lIdx}`}>{renderInlineJsx(line, `${key}-q-${lIdx}`)}</p>
          ))}
        </blockquote>
      );

    case 'ul':
      return (
        <ul key={key} className="my-2.5 space-y-1.5 pl-4 list-disc marker:text-[#2DD4BF]">
          {block.items.map((item, itemIdx) => (
            <li
              key={`${key}-li-${itemIdx}`}
              className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#CBD5E1] pl-1"
            >
              {renderInlineJsx(item, `${key}-li-${itemIdx}`)}
            </li>
          ))}
        </ul>
      );

    case 'ol':
      return (
        <ol key={key} className="my-2.5 space-y-1.5 pl-5 list-decimal marker:text-[#38BDF8] marker:font-mono-tech marker:font-bold">
          {block.items.map((item, itemIdx) => (
            <li
              key={`${key}-oli-${itemIdx}`}
              className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#CBD5E1] pl-1"
            >
              {renderInlineJsx(item, `${key}-oli-${itemIdx}`)}
            </li>
          ))}
        </ol>
      );

    case 'code':
      return (
        <div
          key={key}
          className="my-3 rounded-lg border border-[#1E3A5F] bg-[#040B17] overflow-hidden"
        >
          <div className="px-3 py-1 border-b border-[#1E3A5F] bg-[#081529] flex items-center justify-between">
            <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#7DD3FC]">
              {block.language}
            </span>
          </div>
          <pre className="p-3 overflow-x-auto fp-scroll font-mono-tech text-[11px] sm:text-[11.5px] leading-relaxed text-[#E2E8F0]">
            <code>{block.code}</code>
          </pre>
        </div>
      );

    case 'table':
      return (
        <div
          key={key}
          className="my-3 rounded-lg border border-[#1E3A5F] overflow-x-auto fp-scroll bg-[#081529]"
        >
          <table className="w-full border-collapse text-left text-[11.5px] sm:text-[12px]">
            <thead>
              <tr className="bg-[#0C203D] border-b border-[#1E3A5F]">
                {block.headers.map((header, hIdx) => (
                  <th
                    key={`${key}-th-${hIdx}`}
                    className="px-3 py-2 font-bold text-[#7DD3FC] whitespace-nowrap"
                  >
                    {renderInlineJsx(header, `${key}-th-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3A5F]/65">
              {block.rows.map((row, rIdx) => (
                <tr key={`${key}-tr-${rIdx}`} className="hover:bg-[#0D213F]/70">
                  {row.map((cell, cIdx) => (
                    <td
                      key={`${key}-td-${rIdx}-${cIdx}`}
                      className="px-3 py-2 align-top leading-snug text-[#CBD5E1]"
                    >
                      {renderInlineJsx(cell, `${key}-td-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'hr':
      return <hr key={key} className="my-4 border-t border-[#1E3A5F]" />;

    default:
      return null;
  }
}

export const ProjectDocsDrawer: React.FC<ProjectDocsDrawerProps> = ({
  isOpen,
  onClose,
  lang,
  initialTabIndex = 0,
}) => {
  const [activeTab, setActiveTab] = useState<number>(initialTabIndex);
  const [copied, setCopied] = useState<boolean>(false);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);

  // Pause background WebGL stage to 0% GPU while the docs drawer is open
  useEffect(() => {
    if (!isOpen) return;
    window.dispatchEvent(
      new CustomEvent('tvt:pause-bg-webgl', { detail: { paused: true } }),
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent('tvt:pause-bg-webgl', { detail: { paused: false } }),
      );
    };
  }, [isOpen]);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const currentDoc = PROJECT_DOCS[activeTab] ?? PROJECT_DOCS[0];

  const blocks = useMemo(
    () => parseMarkdownBlocks(currentDoc.markdown),
    [currentDoc.markdown],
  );

  const headings = useMemo(
    () => extractDocHeadings(currentDoc.markdown),
    [currentDoc.markdown],
  );

  const handleSelectTab = useCallback((idx: number) => {
    setActiveTab(idx);
    setCopied(false);
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTop = 0;
    }
  }, []);

  const handleJumpToSection = useCallback((headingId: string) => {
    const container = contentScrollRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#${CSS.escape(headingId)}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleCopyMarkdown = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentDoc.markdown);
      } else {
        const ta = document.createElement('textarea');
        ta.value = currentDoc.markdown;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [currentDoc.markdown]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#030916]/85 p-2 sm:p-5"
      onClick={onClose}
      role="presentation"
    >
      <div
        data-testid="project-docs-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={
          lang === 'vi'
            ? 'Tài Liệu Kỹ Thuật & Kiến Trúc FleetPulse GIS'
            : 'FleetPulse GIS Engineering Documentation Dossier'
        }
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[980px] h-[90vh] max-h-[820px] rounded-xl border border-[#1E3A5F] bg-[#071122] text-[#F8FAFC] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Modal Header */}
        <header className="shrink-0 px-3.5 sm:px-5 py-3 border-b border-[#1E3A5F] bg-[#081326] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0F2942] border border-[#38BDF8]/50 flex items-center justify-center text-[#38BDF8] shrink-0">
              <BookOpenIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-xs sm:text-sm font-extrabold tracking-tight text-[#F8FAFC] truncate">
                  {lang === 'vi'
                    ? 'Hồ Sơ Tài Liệu Kỹ Thuật — FleetPulse GIS'
                    : 'Engineering Dossier — FleetPulse GIS'}
                </h2>
                <span className="hidden sm:inline-flex font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#064E3B] border border-[#10B981]/60 text-[#6EE7B7] whitespace-nowrap shrink-0">
                  WEBGL PAUSED · 0% GPU
                </span>
              </div>
              <p className="text-[10.5px] text-[#94A3B8] truncate">
                {lang === 'vi' ? currentDoc.subtitleVi : currentDoc.subtitleEn}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              data-testid="project-docs-copy-btn"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-mono-tech text-[10.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                copied
                  ? 'border-[#10B981] bg-[#064E3B] text-[#6EE7B7]'
                  : 'border-[#1E3A5F] bg-[#0B1B33] text-[#E2E8F0] hover:border-[#38BDF8]'
              }`}
            >
              {copied ? (
                <CheckIcon className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CopyIcon className="w-3.5 h-3.5 shrink-0 text-[#38BDF8]" />
              )}
              <span className="hidden sm:inline">
                {copied
                  ? lang === 'vi'
                    ? 'Đã Chép MD'
                    : 'Copied MD'
                  : lang === 'vi'
                    ? 'Chép Markdown'
                    : 'Copy Markdown'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              data-testid="project-docs-close-btn"
              aria-label={lang === 'vi' ? 'Đóng tài liệu' : 'Close documentation'}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#1E3A5F] bg-[#0B1B33] hover:border-[#F87171] text-[#CBD5E1] hover:text-white font-mono-tech text-[10.5px] font-bold cursor-pointer"
            >
              <span className="hidden sm:inline">ESC</span>
              <XIcon className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </header>

        {/* 4 Standalone Document Tabs */}
        <nav
          aria-label="Documentation sections"
          className="shrink-0 px-3.5 sm:px-5 py-2 border-b border-[#1E3A5F] bg-[#060F1F] flex items-center gap-1.5 overflow-x-auto fp-scroll"
        >
          {PROJECT_DOCS.map((doc) => {
            const isActive = doc.index === activeTab;
            return (
              <button
                key={doc.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(doc.index)}
                data-testid={`project-docs-tab-${doc.index}`}
                className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                  isActive
                    ? 'bg-[#0EA5E9] border-[#38BDF8] text-[#04101F]'
                    : 'bg-[#0B1B33] border-[#1E3A5F] text-[#CBD5E1] hover:border-[#38BDF8]/70 hover:text-white'
                }`}
              >
                {lang === 'vi' ? doc.tabLabelVi : doc.tabLabelEn}
              </button>
            );
          })}
          <span className="ml-auto hidden lg:inline font-mono-tech text-[10px] text-[#64748B] whitespace-nowrap pl-2">
            {currentDoc.filename}
          </span>
        </nav>

        {/* Quick Section Jump Chips */}
        {headings.length > 0 && (
          <div
            data-testid="project-docs-toc"
            className="shrink-0 px-3.5 sm:px-5 py-1.5 border-b border-[#1E3A5F]/80 bg-[#081326] flex items-center gap-1.5 overflow-x-auto sm:overflow-visible sm:flex-wrap fp-scroll"
          >
            <span className="font-mono-tech text-[9.5px] font-bold uppercase tracking-wider text-[#64748B] shrink-0">
              {lang === 'vi' ? 'Mục nhanh:' : 'Jump:'}
            </span>
            {headings.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => handleJumpToSection(h.id)}
                className="px-2 py-0.5 rounded-md border border-[#1E3A5F] bg-[#0D1C34] hover:border-[#2DD4BF] text-[10px] font-semibold text-[#94A3B8] hover:text-[#5EEAD4] whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                {h.text}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Pure-JSX Document Article Pane */}
        <article
          ref={contentScrollRef}
          data-testid="project-docs-content"
          className="flex-1 min-h-0 overflow-y-auto fp-scroll scroll-contain px-4 sm:px-6 py-4 bg-[#071122]"
        >
          <div className="max-w-[860px] mx-auto pb-4">
            {blocks.map((block, idx) => renderMarkdownBlock(block, idx))}
          </div>
        </article>
      </div>
    </div>,
    document.body,
  );
};

export default ProjectDocsDrawer;
