import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { type Conversion, createConversion, listConversions, ValidationError } from './api';

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export function App() {
  const [km, setKm] = useState('');
  const [result, setResult] = useState<Conversion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Conversion[] | null>(null);
  const [historyFailed, setHistoryFailed] = useState(false);
  const latestLoad = useRef(0);

  const loadHistory = useCallback(async () => {
    // A slow earlier answer must not replace a newer one.
    const load = ++latestLoad.current;
    try {
      const conversions = await listConversions();
      if (load !== latestLoad.current) return;
      setHistory(conversions);
      setHistoryFailed(false);
    } catch {
      if (load === latestLoad.current) setHistoryFailed(true);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      setResult(await createConversion(km.trim()));
      void loadHistory();
    } catch (cause) {
      setResult(null);
      setError(
        cause instanceof ValidationError
          ? cause.message
          : 'The conversion could not be saved. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>Distance Notes</h1>
      <p className="intro">Convert kilometres to miles.</p>

      <form onSubmit={submit} noValidate>
        <label htmlFor="km">Kilometres</label>
        <div className="row">
          <input
            id="km"
            inputMode="decimal"
            autoComplete="off"
            placeholder="12.5"
            value={km}
            onChange={(event) => setKm(event.target.value)}
            aria-invalid={error !== null}
            aria-describedby="km-error"
          />
          <button type="submit" disabled={busy}>
            Convert
          </button>
        </div>
        <p id="km-error" className="error" role="alert">
          {error}
        </p>
      </form>

      <output className="result" htmlFor="km">
        {result && (
          <>
            {result.km} km = <strong>{result.miles} miles</strong>
          </>
        )}
      </output>

      <section aria-labelledby="history-title">
        <h2 id="history-title">Last 10 conversions</h2>
        {historyFailed && (
          <p className="error" role="alert">
            The history could not be loaded.{' '}
            <button type="button" className="link" onClick={() => void loadHistory()}>
              Try again
            </button>
          </p>
        )}
        {history === null && !historyFailed && <p className="muted">Loading…</p>}
        {history?.length === 0 && <p className="muted">No conversions yet.</p>}
        {history !== null && history.length > 0 && (
          <ol>
            {history.map((item) => (
              <li key={item.id}>
                <span>
                  {item.km} km = <strong>{item.miles} miles</strong>
                </span>
                <time dateTime={item.createdAt}>{dateFormat.format(new Date(item.createdAt))}</time>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
