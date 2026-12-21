import { Check, ListTodo, Loader2, LogOut, Pencil, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  fetchCurrentUser,
  logoutUser,
  type AuthResponse,
  type User,
} from "./api/auth";
import {
  ApiError,
  clearStoredTokens,
  getStoredRefreshToken,
  getStoredToken,
  setStoredTokens,
} from "./api/client";
import {
  clearAllItems,
  createItem,
  fetchItems,
  removeItem,
  updateItem,
  type Item,
} from "./api/items";
import { AuthCard } from "./components/AuthCard";

type FilterTab = "all" | "not_done" | "done";

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [input, setInput] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = useCallback(
    (notice: string | null = null, revoke = false) => {
      if (revoke) {
        void logoutUser();
      }
      clearStoredTokens();
      setUser(null);
      setItems([]);
      setInput("");
      setEditingId(null);
      setEditingText("");
      setError(null);
      setAuthNotice(notice);
    },
    []
  );

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError && err.status === 401) {
        handleLogout("Your session expired. Please sign in again.");
        return;
      }
      setError(err instanceof Error ? err.message : fallback);
    },
    [handleLogout]
  );

  useEffect(() => {
    let active = true;
    const token = getStoredToken() || getStoredRefreshToken();
    if (!token) {
      setIsAuthChecking(false);
      return;
    }

    fetchCurrentUser()
      .then((me) => {
        if (active) {
          setUser(me);
        }
      })
      .catch(() => {
        if (active) {
          clearStoredTokens();
        }
      })
      .finally(() => {
        if (active) {
          setIsAuthChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    let active = true;
    setIsLoading(true);

    fetchItems()
      .then((data) => {
        if (active) {
          setItems(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          handleApiError(err, "Failed to load items");
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [user, handleApiError]);

  const handleAuthenticated = (auth: AuthResponse) => {
    setStoredTokens(auth.access_token, auth.refresh_token);
    setAuthNotice(null);
    setError(null);
    setUser(auth.user);
  };

  const addItem = async () => {
    const trimmed = input.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const created = await createItem(trimmed);
      setItems((prev) => [created, ...prev]);
      setInput("");
      if (filter === "done") {
        setFilter("all");
      }
    } catch (err) {
      handleApiError(err, "Failed to add item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditing = (item: Item) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingText("");
  };

  const saveEdit = async (id: string) => {
    const trimmed = editingText.trim();
    if (!trimmed || pendingId === id) return;

    setPendingId(id);
    setError(null);
    try {
      const updated = await updateItem(id, { text: trimmed });
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      cancelEditing();
    } catch (err) {
      handleApiError(err, "Failed to update item");
    } finally {
      setPendingId(null);
    }
  };

  const toggleCompleted = async (item: Item) => {
    if (pendingId === item.id) return;

    setPendingId(item.id);
    setError(null);
    try {
      const updated = await updateItem(item.id, { completed: !item.completed });
      setItems((prev) =>
        prev.map((entry) => (entry.id === item.id ? updated : entry))
      );
    } catch (err) {
      handleApiError(err, "Failed to update item");
    } finally {
      setPendingId(null);
    }
  };

  const deleteItem = async (id: string) => {
    if (pendingId === id) return;

    setPendingId(id);
    setError(null);
    try {
      await removeItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        cancelEditing();
      }
    } catch (err) {
      handleApiError(err, "Failed to delete item");
    } finally {
      setPendingId(null);
    }
  };

  const clearAll = async () => {
    if (isClearing) return;

    setIsClearing(true);
    setError(null);
    try {
      await clearAllItems();
      setItems([]);
      cancelEditing();
    } catch (err) {
      handleApiError(err, "Failed to clear items");
    } finally {
      setIsClearing(false);
    }
  };

  const doneCount = items.filter((item) => item.completed).length;
  const notDoneCount = items.length - doneCount;
  const filteredItems = items.filter((item) => {
    if (filter === "done") return item.completed;
    if (filter === "not_done") return !item.completed;
    return true;
  });

  const filterTabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "All", count: items.length },
    { id: "not_done", label: "Not done", count: notDoneCount },
    { id: "done", label: "Done", count: doneCount },
  ];

  return (
    <div className="app-shell items-page">
      <div className="ambient-glow ambient-glow--top" aria-hidden="true" />
      <div className="ambient-glow ambient-glow--bottom" aria-hidden="true" />

      {isAuthChecking ? (
        <main className="items-card auth-card" aria-label="Checking session">
          <div className="items-empty items-loading">
            <Loader2 size={24} className="items-spinner" />
            <p className="items-empty-subtitle">Checking your session...</p>
          </div>
        </main>
      ) : !user ? (
        <AuthCard
          initialError={authNotice}
          onAuthenticated={handleAuthenticated}
        />
      ) : (
        <main className="items-card" aria-label="Item manager">
          <header className="items-header">
            <div className="items-title-group">
              <span className="items-logo" aria-hidden="true">
                <ListTodo size={20} />
              </span>
              <div>
                <h1>My Items</h1>
                <p>Signed in as {user.full_name || user.email}</p>
              </div>
            </div>

            <div className="items-header-actions">
              <span className="items-count-badge">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
              {doneCount > 0 && (
                <span className="items-done-badge">{doneCount} done</span>
              )}
              {items.length > 0 && (
                <button
                  type="button"
                  className="clear-all-btn"
                  onClick={clearAll}
                  disabled={isClearing}
                >
                  {isClearing ? "Clearing..." : "Clear all"}
                </button>
              )}
              <button
                type="button"
                className="sign-out-btn"
                onClick={() => handleLogout(null, true)}
                title={`Sign out (${user.email})`}
              >
                <LogOut size={14} />
                <span>Sign out</span>
              </button>
            </div>
          </header>

          {error && (
            <div className="items-error" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="items-error-close"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <form
            className="items-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              void addItem();
            }}
          >
            <input
              type="text"
              className="items-input"
              placeholder="Add a new item..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="New item"
              disabled={isSubmitting}
            />
            <button
              type="submit"
              className="items-add-btn"
              disabled={!input.trim() || isSubmitting}
            >
              <Plus size={18} />
              <span>{isSubmitting ? "Adding..." : "Add"}</span>
            </button>
          </form>

          {!isLoading && items.length > 0 && (
            <div className="items-tabs" role="tablist" aria-label="Filter items">
              {filterTabs.map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`items-tab ${isActive ? "items-tab--active" : ""}`}
                    onClick={() => setFilter(tab.id)}
                  >
                    <span>{tab.label}</span>
                    <span className="items-tab-count">{tab.count}</span>
                  </button>
                );
              })}
            </div>
          )}

          {isLoading ? (
            <div className="items-empty items-loading">
              <Loader2 size={22} className="items-spinner" />
              <p className="items-empty-subtitle">Loading items...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="items-empty">
              <p className="items-empty-title">No items yet</p>
              <p className="items-empty-subtitle">
                Type something above and press Enter or click Add.
              </p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="items-empty">
              <p className="items-empty-title">
                {filter === "done" ? "No completed items yet" : "All caught up!"}
              </p>
              <p className="items-empty-subtitle">
                {filter === "done"
                  ? "Tick an item to mark it as done."
                  : "Every item in your list is marked as done."}
              </p>
            </div>
          ) : (
            <ul className="items-list">
              {filteredItems.map((item, index) => {
                const isEditing = editingId === item.id;
                const isBusy = pendingId === item.id || isClearing;

                return (
                  <li
                    key={item.id}
                    className={`item-row ${isEditing ? "item-row--editing" : ""} ${
                      item.completed ? "item-row--completed" : ""
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.completed}
                      aria-label={
                        item.completed
                          ? `Mark ${item.text} as incomplete`
                          : `Mark ${item.text} as complete`
                      }
                      title={item.completed ? "Mark as incomplete" : "Mark as complete"}
                      className={`item-check-btn ${
                        item.completed ? "item-check-btn--checked" : ""
                      }`}
                      onClick={() => void toggleCompleted(item)}
                      disabled={isBusy}
                    >
                      {item.completed && <Check size={14} strokeWidth={2.75} />}
                    </button>

                    <span className="item-index" aria-hidden="true">
                      {index + 1}
                    </span>

                    {isEditing ? (
                      <input
                        type="text"
                        className="item-edit-input"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void saveEdit(item.id);
                          if (e.key === "Escape") cancelEditing();
                        }}
                        aria-label="Edit item"
                        disabled={isBusy}
                        autoFocus
                      />
                    ) : (
                      <span className="item-text">{item.text}</span>
                    )}

                      <div className="item-actions">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              className="item-action-btn item-action-btn--save"
                              onClick={() => void saveEdit(item.id)}
                              disabled={!editingText.trim() || isBusy}
                              aria-label="Save item"
                              title="Save"
                            >
                              <Check size={16} />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              className="item-action-btn"
                              onClick={cancelEditing}
                              disabled={isBusy}
                              aria-label="Cancel edit"
                              title="Cancel"
                            >
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            {!item.completed && (
                              <button
                                type="button"
                                className="item-action-btn item-action-btn--done"
                                onClick={() => void toggleCompleted(item)}
                                disabled={isBusy}
                                aria-label={`Mark ${item.text} as done`}
                                title="Mark as done"
                              >
                                <Check size={15} />
                                <span>Done</span>
                              </button>
                            )}
                            {item.completed && (
                              <button
                                type="button"
                                className="item-action-btn item-action-btn--undo"
                                onClick={() => void toggleCompleted(item)}
                                disabled={isBusy}
                                aria-label={`Mark ${item.text} as not done`}
                                title="Mark as not done"
                              >
                                <span>Undo</span>
                              </button>
                            )}
                            {!item.completed && (
                              <button
                                type="button"
                                className="item-action-btn item-action-btn--edit"
                                onClick={() => startEditing(item)}
                                disabled={isBusy}
                                aria-label={`Edit ${item.text}`}
                                title="Edit"
                              >
                                <Pencil size={15} />
                                <span>Edit</span>
                              </button>
                            )}
                            <button
                              type="button"
                              className="item-action-btn item-action-btn--delete"
                              onClick={() => void deleteItem(item.id)}
                              disabled={isBusy}
                              aria-label={`Delete ${item.text}`}
                              title="Delete"
                            >
                              <Trash2 size={15} />
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                      </div>
                  </li>
                );
              })}
            </ul>
          )}
        </main>
      )}
    </div>
  );
}

export default App;
