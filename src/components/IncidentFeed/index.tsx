import {
  useCallback,
  useDeferredValue,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type RefObject,
} from "react";
import type { Incident } from "../../types";
import { MemoizedIncidentRow } from "../IncidentRow";

export interface IncidentFeedHandle {
  focusSearch: () => void;
  scrollToTop: () => void;
}

interface IncidentFeedProps {
  ref: RefObject<IncidentFeedHandle | null>;
  incidents: Incident[];
  onAcknowledge: (id: string) => void;
}

// [ЗАДАЧА 5: useLayoutEffect vs useEffect]
// 5.1. В IncidentFeed через `useLayoutEffect` (синхронно до Paint браузера) измерь ширину `mainPanelRef.current.getBoundingClientRect().width`, запиши в стейт `panelWidth` и выведи в `Width: {Math.round(panelWidth)}px`. Подпишись на `ResizeObserver` и верни `() => observer.disconnect()` в cleanup.
// 5.2. В IncidentFeed через `useEffect` (асинхронно после Paint) повесь слушатель `keydown` на `window`: при нажатии `(e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'` вызывай `e.preventDefault()` и фокусируй `searchInputRef.current?.focus()`. Обязательно удали слушатель в cleanup.

// [ЗАДАЧА 6: useMemo + useCallback + React.memo]
// 6.1. В IncidentFeed внутри `useMemo(() => ..., [incidents, searchQuery])` отфильтруй инциденты по `searchQuery` (по `title` или `service` без учёта регистра) и отсортируй по приоритету `severity` (`'critical'` -> `'warning'` -> `'info'`).
// 6.2. Оберни компонент `IncidentRow` в `memo(...)`, чтобы 1500 строк не ре-рендерились зря при изменении ширины панели или ре-рендере родителя.
// 6.3. В App оберни `handleAcknowledge` в `useCallback((id: string) => dispatch({ type: 'ACK_INCIDENT', payload: { id } }), [])`, чтобы ссылка на функцию оставалась стабильной и не ломала `memo(IncidentRow)`.

export const IncidentFeed = ({
  ref,
  incidents,
  onAcknowledge,
}: IncidentFeedProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(searchQuery);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const mainPanelRef = useRef<HTMLElement | null>(null);
  const widthTextRef = useRef<HTMLSpanElement | null>(null);

  const isStale = searchQuery !== deferredQuery;

  useImperativeHandle(ref, () => {
    const focusSearch = () => {
      searchInputRef.current?.focus();
    };
    const scrollToTop = () => {
      listContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    };
    return { focusSearch, scrollToTop };
  });

  const hadleChnageInput = (value: string): void => {
    setSearchQuery(value);
  };

  // const filteredIncidents = (() => {})();

  const filteredIncidents = useMemo(() => {
    console.count("🔍 Вызов фильтрации incidents");
    const query = deferredQuery.toLowerCase().trim();
    return incidents.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.service.toLowerCase().includes(query),
    );
  }, [incidents, deferredQuery]);

  const [optimisticIncidents, addOptimisticAck] = useOptimistic(
    filteredIncidents,
    (currentState, targetId: string) => {
      console.warn(currentState.length, "current");
      return currentState.map((item) =>
        item.id === targetId
          ? { ...item, acknowledged: !item.acknowledged }
          : item,
      );
    },
  );

  async function fakeAcknowledgeApi(id: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (Math.random() < 0.35) {
      throw new Error(`Server rejected ACK for ${id}`);
    }
  }

  const handleOptimisticAck = useCallback(
    (id: string) => {
      startTransition(async () => {
        addOptimisticAck(id);

        try {
          await fakeAcknowledgeApi(id);
          onAcknowledge(id);
        } catch (error) {
          console.error((error as Error).message);
        }
      });
    },
    [addOptimisticAck, onAcknowledge],
  );

  useLayoutEffect(() => {
    const element = mainPanelRef.current;
    if (!element) return;

    const updateWidth = () => {
      if (widthTextRef.current) {
        const width = Math.round(element.getBoundingClientRect().width);
        // Меняем текст в DOM напрямую, без рендера React
        widthTextRef.current.textContent = `Width: ${width}px`;
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  console.log("render");
  return (
    <main
      ref={mainPanelRef}
      className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Filter 1,500 incidents by service or title..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
          onChange={(e) => hadleChnageInput(e.target.value)}
          value={searchQuery}
        />
        <span ref={widthTextRef} className="text-xs text-slate-400 font-mono">
          Width: 0px
        </span>
      </div>

      <div
        ref={listContainerRef}
        className={`space-y-2 transition-opacity ${isStale ? "opacity-50" : "opacity-100"}`}
      >
        {optimisticIncidents.slice(0, 150).map((item) => (
          <MemoizedIncidentRow
            key={item.id}
            item={item}
            onAcknowledge={handleOptimisticAck}
          ></MemoizedIncidentRow>
        ))}
      </div>
    </main>
  );
};
