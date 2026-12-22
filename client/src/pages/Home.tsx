import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleAlert,
  LoaderCircle,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import {
  ARENA_CATEGORIES,
  type ArenaCategoryDefinition,
} from "../../../shared/arenaCategories";
import {
  getArenaCategoryData,
  type ArenaCategoryResponse,
  type CategoryKey,
} from "../../../shared/arenaData";

const categories = ARENA_CATEGORIES;
const STORAGE_KEY = "arena-picks-category";

function getStoredCategory(): CategoryKey {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value && categories.some(category => category.id === value))
      return value;
  } catch {
    // Private browsing can disable localStorage; the app still works without it.
  }
  return "writing";
}

function formatScore(score: number | null) {
  if (score === null || !Number.isFinite(score)) return "—";
  return Math.round(score).toLocaleString();
}

function formatDate(date: string | null) {
  if (!date) return "Latest available snapshot";
  const value = new Date(date);
  return Number.isNaN(value.getTime())
    ? date
    : new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(value);
}

function formatTime(date: string) {
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "just now";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

function getAcronym(name: string) {
  const words = name
    .replace(/\([^)]*\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase();
}

function groupCategories(items: ArenaCategoryDefinition[]) {
  const groups = new Map<string, ArenaCategoryDefinition[]>();
  for (const item of items) {
    const group = groups.get(item.section) ?? [];
    group.push(item);
    groups.set(item.section, group);
  }
  return [...groups.entries()];
}

export default function Home() {
  const [selected, setSelected] = useState<CategoryKey>(getStoredCategory);
  const [dataByCategory, setDataByCategory] = useState<
    Partial<Record<CategoryKey, ArenaCategoryResponse>>
  >({});
  const [errorByCategory, setErrorByCategory] = useState<
    Partial<Record<CategoryKey, string>>
  >({});
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState("");
  const currentData = dataByCategory[selected];
  const currentError = errorByCategory[selected];
  const selectedCategory = useMemo(
    () => categories.find(item => item.id === selected) ?? categories[0],
    [selected]
  );

  const filteredCategories = useMemo(() => {
    const query = categoryQuery.trim().toLocaleLowerCase();
    if (!query) return categories;
    return categories.filter(category =>
      `${category.label} ${category.section} ${category.widgetParameter}`
        .toLocaleLowerCase()
        .includes(query)
    );
  }, [categoryQuery]);
  const groupedCategories = useMemo(
    () => groupCategories(filteredCategories),
    [filteredCategories]
  );

  const loadCategory = useCallback(
    async (category: CategoryKey, refresh = false) => {
      if (refresh) setRefreshing(true);
      else setLoading(true);
      setErrorByCategory(prev => ({ ...prev, [category]: undefined }));
      try {
        const payload = await getArenaCategoryData(category, refresh);
        setDataByCategory(prev => ({ ...prev, [category]: payload }));
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Couldn't reach the ranking sources.";
        setErrorByCategory(prev => ({ ...prev, [category]: message }));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, selected);
    } catch {
      // Remembering the category is a convenience, not a requirement.
    }
    if (!dataByCategory[selected]) void loadCategory(selected);
  }, [selected, dataByCategory, loadCategory]);

  const refresh = () => void loadCategory(selected, true);
  const showLoading = loading && !currentData;
  const chooseCategory = (category: ArenaCategoryDefinition) => {
    setSelected(category.id);
    setPickerOpen(false);
    setCategoryQuery("");
  };

  return (
    <div className="arena-app">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Arena Picks home">
          <span className="brand-symbol" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="brand-type">
            arena<span>picks</span>
          </span>
        </a>
        <button
          className="refresh-button"
          onClick={refresh}
          disabled={refreshing}
          aria-label="Refresh rankings"
        >
          {refreshing ? (
            <LoaderCircle className="spin" size={16} />
          ) : (
            <RefreshCw size={16} />
          )}
          <span>{refreshing ? "Checking" : "Refresh"}</span>
        </button>
      </header>

      <main id="top" className="main-content">
        <section className="intro">
          <div className="eyebrow">
            <span className="eyebrow-mark" /> ARENA MODEL PICKS
          </div>
          <h1>
            Good models.
            <br />
            <span>One free.</span>
          </h1>
          <p>
            Explore Arena boards and categories. Two leaders, plus a matching
            model verified at zero cost.
          </p>
        </section>

        <section
          className="category-picker"
          aria-label="Choose an Arena category"
        >
          <button
            className="category-current"
            type="button"
            aria-expanded={pickerOpen}
            aria-controls="category-menu"
            onClick={() => setPickerOpen(open => !open)}
          >
            <span className="category-current-copy">
              <span className="category-current-kicker">ARENA CATEGORY</span>
              <strong>{selectedCategory.label}</strong>
              <span className="category-current-section">
                {selectedCategory.section}
              </span>
            </span>
            <ChevronDown
              className={
                pickerOpen ? "category-chevron is-open" : "category-chevron"
              }
              size={18}
            />
          </button>

          {pickerOpen && (
            <div className="category-menu" id="category-menu">
              <label className="category-search">
                <Search size={16} aria-hidden="true" />
                <input
                  autoFocus
                  type="search"
                  value={categoryQuery}
                  onChange={event => setCategoryQuery(event.target.value)}
                  placeholder="Search Arena boards and categories"
                  aria-label="Search Arena categories"
                />
              </label>
              <div
                className="category-menu-list"
                role="listbox"
                aria-label="Arena categories"
              >
                {groupedCategories.map(([section, items]) => (
                  <section className="category-group" key={section}>
                    <h3>{section}</h3>
                    {items.map(category => (
                      <button
                        className={
                          selected === category.id
                            ? "category-option is-selected"
                            : "category-option"
                        }
                        key={category.id}
                        type="button"
                        role="option"
                        aria-selected={selected === category.id}
                        onClick={() => chooseCategory(category)}
                      >
                        <span>{category.label}</span>
                        <small>{category.widgetParameter}</small>
                      </button>
                    ))}
                  </section>
                ))}
                {filteredCategories.length === 0 && (
                  <p className="category-empty">No matching Arena category.</p>
                )}
              </div>
              <div className="category-menu-foot">
                {categories.length} available categories · rankings from Arena’s
                current dataset
              </div>
            </div>
          )}
        </section>

        <section className="leaderboard-section" aria-live="polite">
          <div className="section-heading">
            <div>
              <div className="section-kicker">{selectedCategory.section}</div>
              <h2>{selectedCategory.label}</h2>
              <p>{currentData?.description ?? selectedCategory.description}</p>
            </div>
            <div className="source-pill">
              <span className="source-dot" /> LIVE SOURCE
            </div>
          </div>

          {showLoading && (
            <div className="loading-panel" role="status">
              <LoaderCircle className="spin" size={22} />
              <span>Checking the latest Arena board…</span>
            </div>
          )}

          {currentError && !currentData && (
            <div className="error-panel" role="alert">
              <CircleAlert size={19} />
              <div>
                <strong>Rankings couldn’t load</strong>
                <p>{currentError}</p>
              </div>
              <button type="button" className="retry-button" onClick={refresh}>
                Retry
              </button>
            </div>
          )}

          {currentData && (
            <>
              <div className="picks-list">
                {currentData.topModels.map((model, index) => (
                  <a
                    className="model-card"
                    href={currentData.leaderboardUrl}
                    target="_blank"
                    rel="noreferrer"
                    key={`${model.rank}-${model.name}`}
                  >
                    <div className="card-rank">0{index + 1}</div>
                    <div className="model-monogram">
                      {getAcronym(model.name)}
                    </div>
                    <div className="model-copy">
                      <div className="model-brow">ARENA RANK #{model.rank}</div>
                      <h3>{model.name}</h3>
                      <span className="model-meta">
                        {model.organization || "Arena-ranked model"}
                      </span>
                    </div>
                    <div className="score-block">
                      <span>SCORE</span>
                      <strong>{formatScore(model.score)}</strong>
                    </div>
                    <ArrowUpRight className="card-arrow" size={15} />
                  </a>
                ))}

                {currentData.freePick ? (
                  <a
                    className="model-card free-card"
                    href={currentData.freePick.providerUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="card-rank free-rank">03</div>
                    <div className="model-monogram free-monogram">
                      <Sparkles size={19} />
                    </div>
                    <div className="model-copy">
                      <div className="model-brow free-brow">
                        <span>
                          <Check size={11} strokeWidth={3} /> FREE PICK
                        </span>
                        <span>ARENA #{currentData.freePick.rank}</span>
                      </div>
                      <h3>{currentData.freePick.name}</h3>
                      <span className="model-meta">
                        Verified $0 route on OpenRouter · limits may apply
                      </span>
                    </div>
                    <div className="score-block">
                      <span>SCORE</span>
                      <strong>{formatScore(currentData.freePick.score)}</strong>
                    </div>
                    <ArrowUpRight className="card-arrow" size={15} />
                  </a>
                ) : (
                  <div
                    className="model-card free-card free-unavailable"
                    role="status"
                  >
                    <div className="card-rank free-rank">03</div>
                    <div className="model-monogram free-monogram">
                      <Sparkles size={19} />
                    </div>
                    <div className="model-copy">
                      <div className="model-brow free-brow">
                        FREE PICK · VERIFYING
                      </div>
                      <h3>No verified free match yet</h3>
                      <span className="model-meta">
                        No matching model with confirmed zero cost and the
                        required task modalities was found. A paid or
                        incompatible model is never used as a substitute.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="source-strip">
                <div className="source-icon">
                  <BookOpen size={16} />
                </div>
                <div className="source-copy">
                  <span>
                    {currentData.sourceLabel}{" "}
                    <span className="source-separator">·</span> Snapshot{" "}
                    {formatDate(currentData.snapshotDate)}
                  </span>
                  <small>
                    Checked at {formatTime(currentData.checkedAt)} · Free route
                    checked separately
                  </small>
                </div>
                <a
                  href={currentData.leaderboardUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open the official Arena leaderboard"
                >
                  <ArrowUpRight size={16} />
                </a>
              </div>

              {currentError && (
                <p className="stale-note">
                  <CircleAlert size={13} /> Refresh failed; showing the last
                  successful check.
                </p>
              )}
            </>
          )}
        </section>

        <section className="truth-note">
          <span className="truth-icon">
            <Check size={13} />
          </span>
          <p>
            <strong>The free slot stays strict.</strong> A model must match the
            Arena name, cost $0 for prompt/completion, and support that
            category’s input/output types. If a required modality price can’t be
            verified as free, the slot stays unavailable.
          </p>
        </section>

        <details className="install-help">
          <summary>
            <span className="install-icon">
              <ArrowDownToLine size={16} />
            </span>
            <span>Add to your iPhone Home Screen</span>
            <ChevronDown className="install-chevron" size={15} />
          </summary>
          <div className="install-steps">
            In Safari, tap <strong>Share</strong>, then{" "}
            <strong>Add to Home Screen</strong> for the switchable app. For a
            live Home Screen widget card, use the companion Scriptable script;
            iOS does not create native widgets directly from web pages. For the
            selected category, set the Scriptable widget parameter to{" "}
            <code>{selectedCategory.widgetParameter}</code>.
          </div>
        </details>

        <footer className="app-footer">
          <span>Ranked by real Arena votes. Not an endorsement.</span>
          <a
            href="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset"
            target="_blank"
            rel="noreferrer"
          >
            Data & attribution <ArrowUpRight size={12} />
          </a>
        </footer>
      </main>
    </div>
  );
}
