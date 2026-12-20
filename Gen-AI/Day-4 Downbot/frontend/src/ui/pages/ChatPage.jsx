import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  ArrowUp,
  Bot,
  ChevronDown,
  LoaderCircle,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  createConversationRequest,
  deleteConversationRequest,
  getChatApiErrorMessage,
  getConversationRequest,
  listConversationsRequest,
  sendMessageStreamRequest,
} from "../../api/chatApi.js";
import { useAuth } from "../../hooks/useAuth.js";
import { clearAuthError } from "../../state/authSlice.js";
import { Brand } from "../components/Brand.jsx";

const suggestions = [
  {
    title: "Plan something memorable",
    prompt: "Help me plan a relaxed weekend that feels special but doesn't cost much.",
  },
  {
    title: "Make a tricky topic simple",
    prompt: "Explain how large language models work in a simple, memorable way.",
  },
  {
    title: "Get unstuck",
    prompt: "I have a big goal but don't know where to start. Help me break it down.",
  },
  {
    title: "Write with confidence",
    prompt: "Help me write a clear, friendly message asking for a meeting.",
  },
];

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "D";
}

function formatConversationDate(value) {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function upsertConversation(conversations, updatedConversation) {
  return [
    updatedConversation,
    ...conversations.filter((conversation) => conversation.id !== updatedConversation.id),
  ];
}

export function ChatPage() {
  const dispatch = useDispatch();
  const { user, accessToken, signOut, status: authStatus, error: authError } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [sending, setSending] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState(null);
  const [streamingConversationId, setStreamingConversationId] = useState(null);
  const [streamingSelectionVersion, setStreamingSelectionVersion] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const activeConversationRef = useRef(null);
  const selectionVersionRef = useRef(0);
  const skipConversationLoadRef = useRef(null);
  const messageEndRef = useRef(null);
  const textareaRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingHistory(true);
    listConversationsRequest(accessToken)
      .then((items) => {
        if (!cancelled) setConversations(items);
      })
      .catch((requestError) => {
        if (!cancelled) setError(getChatApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  useEffect(() => {
    function handleGlobalKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === "Escape") {
        setProfileOpen(false);
        setSidebarOpen(false);
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      setLoadingConversation(false);
      return undefined;
    }

    if (skipConversationLoadRef.current === activeConversationId) {
      skipConversationLoadRef.current = null;
      setLoadingConversation(false);
      return undefined;
    }

    let cancelled = false;
    setLoadingConversation(true);
    getConversationRequest(accessToken, activeConversationId)
      .then((conversation) => {
        if (!cancelled) setMessages(conversation.messages);
      })
      .catch((requestError) => {
        if (!cancelled) setError(getChatApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!cancelled) setLoadingConversation(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, activeConversationId]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
  }, [draft]);

  const visibleConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? conversations.filter((conversation) => conversation.title.toLowerCase().includes(query))
      : conversations;
  }, [conversations, search]);

  const groupedConversations = useMemo(() => {
    return visibleConversations.reduce((groups, conversation) => {
      const group = formatConversationDate(conversation.updatedAt);
      if (!groups[group]) groups[group] = [];
      groups[group].push(conversation);
      return groups;
    }, {});
  }, [visibleConversations]);

  function startNewChat() {
    selectionVersionRef.current += 1;
    skipConversationLoadRef.current = null;
    activeConversationRef.current = null;
    setActiveConversationId(null);
    setMessages([]);
    setDraft("");
    setError("");
    setSidebarOpen(false);
    textareaRef.current?.focus();
  }

  function openConversation(conversationId) {
    selectionVersionRef.current += 1;
    skipConversationLoadRef.current = null;
    activeConversationRef.current = conversationId;
    setActiveConversationId(conversationId);
    setMessages([]);
    setLoadingConversation(true);
    setError("");
    setSidebarOpen(false);
  }

  async function handleDeleteConversation(event, conversationId) {
    event.stopPropagation();
    const conversation = conversations.find((item) => item.id === conversationId);
    if (!conversation || !window.confirm(`Delete "${conversation.title}"?`)) return;

    try {
      await deleteConversationRequest(accessToken, conversationId);
      setConversations((current) => current.filter((item) => item.id !== conversationId));
      if (activeConversationRef.current === conversationId) startNewChat();
    } catch (requestError) {
      setError(getChatApiErrorMessage(requestError));
    }
  }

  async function handleSend(event) {
    event?.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    const selectedConversationId = activeConversationId;
    const selectionVersion = selectionVersionRef.current;
    const requestId = Date.now();
    const pendingUserId = `pending-user-${requestId}`;
    const assistantMessageId = `streaming-assistant-${requestId}`;
    setDraft("");
    setError("");
    setSending(true);
    setStreamingMessageId(assistantMessageId);
    setStreamingConversationId(selectedConversationId);
    setStreamingSelectionVersion(selectionVersion);
    setMessages((current) => [
      ...current,
      { id: pendingUserId, role: "user", content },
    ]);

    let conversationId = selectedConversationId;
    try {
      if (!conversationId) {
        const created = await createConversationRequest(
          accessToken,
          content.slice(0, 60) || "New chat",
        );
        conversationId = created.id;
        setConversations((current) => upsertConversation(current, created));
        if (selectionVersionRef.current === selectionVersion) {
          skipConversationLoadRef.current = conversationId;
          activeConversationRef.current = conversationId;
          setActiveConversationId(conversationId);
          setStreamingConversationId(conversationId);
        }
      }

      const conversation = await sendMessageStreamRequest(
        accessToken,
        conversationId,
        content,
        (text) => {
          if (
            selectionVersionRef.current !== selectionVersion ||
            activeConversationRef.current !== conversationId
          ) {
            return;
          }
          setMessages((current) => {
            const existing = current.some((message) => message.id === assistantMessageId);
            return existing
              ? current.map((message) => message.id === assistantMessageId
                ? { ...message, content: message.content + text }
                : message)
              : [...current, { id: assistantMessageId, role: "assistant", content: text }];
          });
        },
      );
      setConversations((current) => upsertConversation(current, conversation));
      if (
        selectionVersionRef.current === selectionVersion &&
        activeConversationRef.current === conversationId
      ) {
        setMessages(conversation.messages);
      }
    } catch (requestError) {
      const currentTargetId = conversationId || selectedConversationId;
      if (
        selectionVersionRef.current === selectionVersion &&
        activeConversationRef.current === currentTargetId
      ) {
        setMessages((current) => current.filter(
          (message) => message.id !== pendingUserId && message.id !== assistantMessageId,
        ));
        setDraft(content);
        setError(getChatApiErrorMessage(requestError));
      }
    } finally {
      setSending(false);
      setStreamingMessageId(null);
      setStreamingConversationId(null);
      setStreamingSelectionVersion(null);
    }
  }

  function handleComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleSend();
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const isEmptyChat = messages.length === 0 && !loadingConversation;

  return (
    <main className="chat-app">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          className="chat-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      )}
      <aside className={`chat-sidebar${sidebarOpen ? " is-open" : ""}`}>
        <div className="chat-sidebar-top">
          <Brand />
          <button
            aria-label="Close navigation"
            className="chat-icon-button chat-mobile-close"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <button className="chat-new-button" onClick={startNewChat} type="button">
          <Plus size={17} strokeWidth={2.2} />
          <span>New chat</span>
          <span className="chat-shortcut">Ctrl K</span>
        </button>

        <label className="chat-search">
          <Search size={16} aria-hidden="true" />
          <input
            aria-label="Search chat history"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search conversations"
            ref={searchInputRef}
            value={search}
          />
        </label>

        <div className="chat-history">
          <p className="chat-section-label">Your conversations</p>
          {loadingHistory ? (
            <div className="chat-history-state">
              <LoaderCircle className="chat-spin" size={16} />
              Loading history
            </div>
          ) : Object.keys(groupedConversations).length ? (
            Object.entries(groupedConversations).map(([group, items]) => (
              <section className="chat-history-group" key={group}>
                <p className="chat-history-date">{group}</p>
                {items.map((conversation) => (
                  <div className="chat-history-row" key={conversation.id}>
                    <button
                      className={`chat-history-item${activeConversationId === conversation.id ? " is-active" : ""}`}
                      onClick={() => openConversation(conversation.id)}
                      title={conversation.title}
                      type="button"
                    >
                      <MessageSquare className="chat-history-icon" size={15} />
                      <span className="chat-history-title">{conversation.title}</span>
                    </button>
                    <button
                      aria-label={`Delete ${conversation.title}`}
                      className="chat-history-delete"
                      onClick={(event) => handleDeleteConversation(event, conversation.id)}
                      type="button"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </section>
            ))
          ) : (
            <p className="chat-history-empty">
              {search ? "No matching conversations" : "Your chats will show up here."}
            </p>
          )}
        </div>

        <div className="chat-sidebar-bottom">
          <div className="chat-profile-wrap">
            {profileOpen && (
              <div className="chat-profile-menu">
                <div className="chat-profile-menu-heading">
                  <span className="chat-avatar">{getInitials(user?.name)}</span>
                  <span className="chat-profile-copy">
                    <strong>{user?.name}</strong>
                    <small>{user?.email}</small>
                  </span>
                </div>
                <div className="chat-profile-divider" />
                <button
                  className="chat-signout-button"
                  disabled={authStatus === "loading"}
                  onClick={signOut}
                  type="button"
                >
                  <LogOut size={16} />
                  {authStatus === "loading" ? "Signing out..." : "Sign out"}
                </button>
              </div>
            )}
            <button
              aria-expanded={profileOpen}
              className="chat-profile-button"
              onClick={() => setProfileOpen((open) => !open)}
              type="button"
            >
              <span className="chat-avatar">{getInitials(user?.name)}</span>
              <span className="chat-profile-copy">
                <strong>{user?.name}</strong>
                <small>Personal workspace</small>
              </span>
              <ChevronDown className="chat-profile-chevron" size={16} />
            </button>
          </div>
        </div>
      </aside>

      <section className="chat-main">
        <header className="chat-topbar">
          <div className="chat-topbar-left">
            <button
              aria-label="Open navigation"
              className="chat-icon-button chat-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <Menu size={19} />
            </button>
            <span className="chat-current-title">
              {activeConversationId
                ? conversations.find((item) => item.id === activeConversationId)?.title || "Conversation"
                : "New conversation"}
            </span>
          </div>
          <div className="chat-model-pill">
            <Sparkles size={14} />
            <span>Downbot</span>
            <ChevronDown size={14} />
          </div>
        </header>

        <div className="chat-content-scroll">
          <div className={`chat-thread${isEmptyChat ? " is-empty" : ""}`}>
            {isEmptyChat ? (
              <div className="chat-welcome">
                <span className="chat-welcome-mark">
                  <Sparkles size={23} strokeWidth={1.7} />
                </span>
                <p className="chat-eyebrow">A little room to think</p>
                <h1>
                  What's on your mind,
                  <br />
                  <span>{firstName}?</span>
                </h1>
                <p className="chat-welcome-copy">
                  Ask a question, explore an idea, or start with one of these.
                </p>
                <div className="chat-suggestions">
                  {suggestions.map((suggestion) => (
                    <button
                      className="chat-suggestion"
                      key={suggestion.title}
                      onClick={() => {
                        setDraft(suggestion.prompt);
                        textareaRef.current?.focus();
                      }}
                      type="button"
                    >
                      <span>{suggestion.title}</span>
                      <small>{suggestion.prompt}</small>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="chat-messages">
                {loadingConversation && (
                  <div className="chat-history-state">
                    <LoaderCircle className="chat-spin" size={16} />
                    Loading conversation
                  </div>
                )}
                {messages.map((message) => (
                  <article
                    className={`chat-message chat-message-${message.role}`}
                    key={message.id || `${message.role}-${message.createdAt}-${message.content.slice(0, 12)}`}
                  >
                    {message.role === "assistant" && (
                      <span className="chat-assistant-mark">
                        <Bot size={17} />
                      </span>
                    )}
                    <div className="chat-message-content">
                      <p>{message.content}</p>
                    </div>
                  </article>
                ))}
                {sending &&
                  streamingMessageId &&
                  selectionVersionRef.current === streamingSelectionVersion &&
                  activeConversationId === streamingConversationId &&
                  !messages.some((message) => message.id === streamingMessageId) && (
                  <div aria-label="Downbot is thinking" className="chat-message chat-message-assistant" role="status">
                    <span className="chat-assistant-mark">
                      <Bot size={17} />
                    </span>
                    <div className="chat-thinking">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                )}
                <div ref={messageEndRef} />
              </div>
            )}

            {(error || authError) && (
              <div className="chat-error" role="alert">
                <span>{error || authError}</span>
                <button
                  aria-label="Dismiss error"
                  onClick={() => {
                    setError("");
                    dispatch(clearAuthError());
                  }}
                  type="button"
                >
                  <X size={15} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="chat-composer-area">
          <form className="chat-composer" onSubmit={handleSend}>
            <textarea
              aria-label="Message Downbot"
              autoComplete="off"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleComposerKeyDown}
              placeholder="Message Downbot..."
              ref={textareaRef}
              rows={1}
              value={draft}
            />
            <div className="chat-composer-footer">
              <span className="chat-composer-hint">
                <span className="chat-status-dot" />
                Your conversations stay private
              </span>
              <button
                aria-label="Send message"
                className="chat-send-button"
                disabled={!draft.trim() || sending}
                type="submit"
              >
                {sending ? <LoaderCircle className="chat-spin" size={17} /> : <ArrowUp size={18} />}
              </button>
            </div>
          </form>
          <p className="chat-disclaimer">Downbot can make mistakes. Check important information.</p>
        </div>
      </section>
    </main>
  );
}
