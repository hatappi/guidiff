import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { ChatContext, ChatMessage, ChatOptions, ReviewComment, ReviewPayload } from '@guidiff/schema';
import * as api from './api.ts';
import { loadChatOptions, saveChatOptions } from './chat-options.ts';
import ChatPanel from './components/ChatPanel.tsx';
import DoneScreen from './components/DoneScreen.tsx';
import FileDiffView from './components/FileDiffView.tsx';
import GuideSectionBlock from './components/GuideSectionBlock.tsx';
import ResizeHandle from './components/ResizeHandle.tsx';
import SubmitModal from './components/SubmitModal.tsx';
import { buildSectionGroups } from './sections.ts';
import { useTheme } from './theme-context.tsx';
import { renderMarkdown } from './markdown.ts';
import type { CommentDraft } from './draft.ts';

export default function App() {
  const { theme, toggle: toggleTheme } = useTheme();
  const [payload, setPayload] = useState<ReviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'unified' | 'split'>('unified');
  const [modalOpen, setModalOpen] = useState(false);
  const [finished, setFinished] = useState<'submit' | 'cancel' | null>(null);
  const [overviewOpen, setOverviewOpen] = useState(true);
  // null until the reviewer picks a tab: then it defaults to Overview when
  // the CLI was given an overview page, so the big picture comes first.
  const [tab, setTab] = useState<'overview' | 'diff' | null>(null);
  const [scrollTarget, setScrollTarget] = useState<string | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [chatStreaming, setChatStreaming] = useState(false);
  const [chatOptions, setChatOptions] = useState<ChatOptions>(() => loadChatOptions());
  const [draft, setDraft] = useState<CommentDraft | null>(null);
  const placeholderId = useRef(-1);
  const turnRef = useRef(0);
  const aiEnabled = payload?.ai.enabled ?? false;
  const activeTab = tab ?? (payload?.overviewHtml ? 'overview' : 'diff');

  useEffect(() => {
    api.fetchReview().then(setPayload).catch((e) => setError(String(e)));
  }, []);

  // Load the transcript once the payload says AI is on, so a reload keeps
  // the conversation.
  useEffect(() => {
    if (!aiEnabled) return;
    api.fetchChat().then((r) => setChat(r.messages)).catch(() => {});
  }, [aiEnabled]);

  const repo = payload?.repo;
  useEffect(() => {
    if (repo) document.title = `${repo} · guidiff`;
  }, [repo]);

  const groups = useMemo(
    () => (payload?.guide ? buildSectionGroups(payload.guide, payload.files) : null),
    [payload?.guide, payload?.files],
  );

  // The sticky header's height varies with the overview panel's open state
  // and summary length. Publish the measured height as --header-h so the
  // sticky offsets in CSS track it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    // getBoundingClientRect keeps the fractional height; offsetHeight rounds,
    // and rounding up opens a sub-pixel gap above the sticky file headers.
    const apply = () =>
      document.documentElement.style.setProperty('--header-h', `${el.getBoundingClientRect().height}px`);
    apply();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [payload, overviewOpen, activeTab]);

  // Cmd/Ctrl+Enter opens the submit modal from anywhere. The same chord
  // submits a comment form and the modal itself, so skip the presses those
  // already claimed — an unguarded listener would open the modal every time
  // a comment is posted.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key !== 'Enter') return;
      if (e.defaultPrevented || modalOpen) return;
      const el = e.target as HTMLElement | null;
      if (el?.isContentEditable || el?.tagName === 'TEXTAREA' || el?.tagName === 'INPUT') return;
      setModalOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  // Marking viewed collapses the file, shifting everything below it, so the
  // scroll must run after React commits the collapse — an effect, not the
  // event handler, or it would target the pre-collapse position.
  useEffect(() => {
    if (!scrollTarget) return;
    document.getElementById(scrollTarget)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    setScrollTarget(null);
  }, [scrollTarget]);

  if (finished === 'submit') {
    return (
      <DoneScreen message="✅ Review submitted — the result has been returned to your session. You can close this tab." />
    );
  }
  if (finished === 'cancel') {
    return <DoneScreen message="Review cancelled. You can close this tab." />;
  }
  if (error) return <div className="error">Failed to load review: {error}</div>;
  if (!payload) return <div className="loading">Loading…</div>;

  const jumpTo = (file: string, _line?: number) => {
    // The diff is display:none on the Overview tab, so switch first and
    // commit synchronously; otherwise there is nothing to scroll to.
    if (activeTab !== 'diff') flushSync(() => setTab('diff'));
    document.getElementById(`file-${file}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  // Section reviewed and file viewed are kept in sync in both directions. On
  // startup the CLI seeds reviewedSections from persisted viewed state using
  // the same "all files viewed" rule, so both checkboxes survive a restart.
  const toggleSection = (id: string, reviewed: boolean) => {
    api.setSectionReviewed(id, reviewed).catch(() => {});
    if (reviewed && groups) {
      const next = groups[groups.findIndex((g) => g.section.id === id) + 1];
      if (next) setScrollTarget(next.files[0] ? `file-${next.files[0].path}` : `section-${next.section.id}`);
    }
    const group = groups?.find((g) => g.section.id === id);
    const paths = new Set(group?.files.map((f) => f.path));
    for (const f of group?.files ?? []) {
      if (f.state.viewed !== reviewed) api.setFileViewed(f.path, reviewed).catch(() => {});
    }
    setPayload((p) => p && {
      ...p,
      reviewedSections: reviewed
        ? (p.reviewedSections.includes(id) ? p.reviewedSections : [...p.reviewedSections, id])
        : p.reviewedSections.filter((s) => s !== id),
      files: p.files.map((f) =>
        paths.has(f.path) && f.state.viewed !== reviewed
          ? { ...f, state: { ...f.state, viewed: reviewed, changedSinceLastView: false } }
          : f,
      ),
    });
  };

  const toggleViewed = (path: string, viewed: boolean) => {
    api.setFileViewed(path, viewed).catch(() => {});
    if (viewed) {
      const ordered = groups ? groups.flatMap((g) => g.files) : payload.files;
      const next = ordered[ordered.findIndex((f) => f.path === path) + 1];
      if (next) setScrollTarget(`file-${next.path}`);
    }
    const group = groups?.find((g) => g.files.some((f) => f.path === path));
    let sectionUpdate: { id: string; reviewed: boolean } | null = null;
    if (group) {
      const isReviewed = payload.reviewedSections.includes(group.section.id);
      const allViewed = group.files.every((f) => (f.path === path ? viewed : f.state.viewed));
      if (viewed && allViewed && !isReviewed) sectionUpdate = { id: group.section.id, reviewed: true };
      else if (!viewed && isReviewed) sectionUpdate = { id: group.section.id, reviewed: false };
    }
    if (sectionUpdate) api.setSectionReviewed(sectionUpdate.id, sectionUpdate.reviewed).catch(() => {});
    setPayload((p) => p && {
      ...p,
      files: p.files.map((f) =>
        f.path === path ? { ...f, state: { ...f.state, viewed, changedSinceLastView: false } } : f,
      ),
      reviewedSections: !sectionUpdate
        ? p.reviewedSections
        : sectionUpdate.reviewed
          ? (p.reviewedSections.includes(sectionUpdate.id) ? p.reviewedSections : [...p.reviewedSections, sectionUpdate.id])
          : p.reviewedSections.filter((s) => s !== sectionUpdate.id),
    });
  };

  const addComment = (c: ReviewComment) => {
    api.createComment(c).then((stored) =>
      setPayload((p) => p && { ...p, comments: [...p.comments, stored] }),
    );
  };
  const updateComment = (id: number, body: string, suggestion?: string | null) => {
    api.updateComment(id, body, suggestion).then((updated) =>
      setPayload((p) => p && { ...p, comments: p.comments.map((c) => (c.id === id ? updated : c)) }),
    );
  };
  const deleteComment = (id: number) => {
    api.deleteComment(id).then(() =>
      setPayload((p) => p && { ...p, comments: p.comments.filter((c) => c.id !== id) }),
    );
  };

  // Optimistic placeholders use fresh negative ids per turn so they never
  // collide with server ids or with a stale placeholder left behind when a
  // re-fetch failed; the transcript is re-fetched once the stream ends. The
  // turn counter guards that re-fetch: if turn B starts and finishes while
  // turn A's re-fetch is still in flight, A's stale transcript must not
  // overwrite B's placeholders.
  const askAi = async (content: string, context?: ChatContext) => {
    if (chatStreaming) return;
    const turn = ++turnRef.current;
    const userId = placeholderId.current--;
    const assistantId = placeholderId.current--;
    setChatOpen(true);
    setChatStreaming(true);
    setChat((c) => [
      ...c,
      {
        id: userId, role: 'user', content, status: 'done',
        ...(context ? { context } : {}),
        ...(chatOptions.model || chatOptions.effort ? { options: chatOptions } : {}),
      },
      { id: assistantId, role: 'assistant', content: '', status: 'streaming' },
    ]);
    try {
      for await (const ev of api.sendChatMessage(content, context, chatOptions)) {
        if (ev.type === 'delta') {
          setChat((c) => c.map((m) => (m.id === assistantId ? { ...m, content: m.content + ev.text } : m)));
        } else {
          setChat((c) => c.map((m) => (m.id === assistantId ? ev.message : m)));
        }
      }
    } catch (e) {
      setChat((c) => c.map((m) => (m.id === assistantId ? { ...m, status: 'error', error: String(e) } : m)));
    } finally {
      setChatStreaming(false);
      api.fetchChat().then((r) => {
        // A later turn owns the transcript now; its own re-fetch will land.
        if (turnRef.current === turn) setChat(r.messages);
      }).catch(() => {});
    }
  };
  const changeChatOptions = (o: ChatOptions) => { setChatOptions(o); saveChatOptions(o); };
  const abortChat = () => { api.abortChat().catch(() => {}); };
  const clearChat = () => {
    api.clearChat().then(() => setChat([])).catch(() => {});
  };
  const addAsComment = (answer: ChatMessage, question: ChatMessage) => {
    const c = question.context;
    if (!c || c.startLine === undefined || c.endLine === undefined) return;
    // A viewed file is collapsed and cannot show a form; expand it first.
    const target = payload.files.find((f) => f.path === c.file);
    if (target?.state.viewed) toggleViewed(c.file, false);
    setDraft({ file: c.file, side: c.side ?? 'new', startLine: c.startLine, endLine: c.endLine, body: answer.content.trim() });
    setScrollTarget(`file-${c.file}`);
  };

  const viewedCount = payload.files.filter((f) => f.state.viewed).length;

  const diffProps = (f: ReviewPayload['files'][number]) => ({
    file: f,
    comments: payload.comments.filter((c) => c.file === f.path),
    viewMode,
    onToggleViewed: toggleViewed,
    onAddComment: addComment,
    onUpdateComment: updateComment,
    onDeleteComment: deleteComment,
    // FileDiffView calls onAskAi(context, question); askAi takes (content, context).
    ...(aiEnabled ? { onAskAi: (context: ChatContext, question: string) => { void askAi(question, context); }, askAiDisabled: chatStreaming } : {}),
    draft,
    onDraftConsumed: () => setDraft(null),
  });

  return (
    <div className="app" data-chat-open={chatOpen || undefined}>
      <div className="app-header" ref={headerRef}>
        <header className="header">
          <h1>guidiff</h1>
          <span className="version">v{payload.version}</span>
          <span className="repo">{payload.repo}</span>
          <span className="target">{payload.target}</span>
          {payload.overviewHtml && (
            <div className="tabs" role="tablist">
              {(['overview', 'diff'] as const).map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={activeTab === t}
                  className={activeTab === t ? 'selected' : undefined}
                  onClick={() => setTab(t)}
                >
                  {t === 'overview' ? 'Overview' : 'Diff'}
                </button>
              ))}
            </div>
          )}
          <span className="progress">
            {payload.guide && groups
              ? `${payload.reviewedSections.filter((id) => groups.some((g) => g.section.id === id)).length} / ${groups.length} sections reviewed`
              : `${viewedCount} / ${payload.files.length} files viewed`}
          </span>
          <button className="theme-toggle" aria-label="Toggle theme" onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button className="view-toggle" onClick={() => setViewMode(viewMode === 'unified' ? 'split' : 'unified')}>
            {viewMode === 'unified' ? 'Split view' : 'Unified view'}
          </button>
          {aiEnabled && (
            <button className={chatOpen ? 'selected' : undefined} aria-pressed={chatOpen} onClick={() => setChatOpen((o) => !o)}>Ask AI</button>
          )}
          <button className="primary" onClick={() => setModalOpen(true)}>Submit</button>
          <button onClick={() => { api.cancelReview().finally(() => setFinished('cancel')); }}>Cancel</button>
        </header>
        {payload.guide && activeTab === 'diff' && (
          <section className="overview-panel">
            <h2 className="overview-heading">
              <button
                className="overview-heading-toggle"
                aria-expanded={overviewOpen}
                onClick={() => setOverviewOpen((o) => !o)}
              >
                <span className="overview-chevron" aria-hidden="true">
                  {overviewOpen ? '▾' : '▸'}
                </span>
                {payload.guide.title}
              </button>
            </h2>
            {overviewOpen && (
              <div
                className="guide-summary markdown-body"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(payload.guide.summary) }}
              />
            )}
          </section>
        )}
      </div>
      {payload.overviewHtml && (
        // Kept mounted (hidden, not unmounted) so the page's scroll position
        // survives tab switches.
        <main className="overview-page" hidden={activeTab !== 'overview'}>
          {/* Empty sandbox: no scripts, opaque origin. The server's CSP locks
              the page down too. color-scheme makes prefers-color-scheme
              inside the page follow guidiff's theme toggle. */}
          <iframe
            className="overview-frame"
            title="Visual overview"
            src="/overview.html"
            sandbox=""
            style={{ colorScheme: theme }}
          />
        </main>
      )}
      {/* display:contents keeps the diff layout's existing CSS untouched;
          display:none on the Overview tab keeps drafts and scroll alive. */}
      <div className="diff-tab" style={{ display: activeTab === 'diff' ? 'contents' : 'none' }}>
      {payload.guide && groups ? (
        <main className="sections">
          {groups.map((g, i) => (
            <section key={g.section.id} className="section-row" id={`section-${g.section.id}`}>
              <GuideSectionBlock
                section={g.section}
                position={`${i + 1} / ${groups.length}`}
                reviewed={payload.reviewedSections.includes(g.section.id)}
                files={g.files.map((f) => ({
                  path: f.path,
                  line: g.section.anchors.find((a) => a.file === f.path)?.lines?.[0],
                }))}
                onToggleSection={toggleSection}
                onJump={jumpTo}
              />
              <div className="section-files">
                {g.files.map((f) => (
                  <FileDiffView key={f.path} {...diffProps(f)} />
                ))}
              </div>
              <ResizeHandle />
            </section>
          ))}
        </main>
      ) : (
        <div className="layout">
          <aside className="guide-pane">
            <h2>Files</h2>
            <ul className="file-list">
              {payload.files.map((f) => (
                <li key={f.path}>
                  <button className="anchor-link" onClick={() => jumpTo(f.path)}>{f.path}</button>
                </li>
              ))}
            </ul>
          </aside>
          <main className="main">
            {payload.files.map((f) => (
              <FileDiffView key={f.path} {...diffProps(f)} />
            ))}
          </main>
          <ResizeHandle />
        </div>
      )}
      </div>
      {aiEnabled && chatOpen && (
        <ChatPanel
          messages={chat}
          streaming={chatStreaming}
          onSend={(content) => { void askAi(content); }}
          onAbort={abortChat}
          onClear={clearChat}
          onClose={() => setChatOpen(false)}
          onJump={(file) => jumpTo(file)}
          onAddAsComment={addAsComment}
          options={chatOptions}
          onOptionsChange={changeChatOptions}
        />
      )}
      {modalOpen && payload && (
        <SubmitModal
          comments={payload.comments}
          onClose={() => setModalOpen(false)}
          onSubmit={(verdict, overall) => api.submitReview(verdict, overall).then(() => setFinished('submit'))}
        />
      )}
    </div>
  );
}
