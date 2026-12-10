import { useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const EMPTY_FORM = {
  category: 'NORMAL',
  weight: '',
  length: '',
  width: '',
  height: '',
};

const CATEGORY_LABELS = {
  DOCUMENT: 'Document',
  NORMAL: 'Normal',
  FRAGILE: 'Fragile',
};

const PRICE_FORMAT = new Intl.NumberFormat('en-LK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPrice(amount) {
  return 'Rs. ' + PRICE_FORMAT.format(amount);
}

// All four measurements follow the same input rules.
function MeasurementInput({ name, label, unit, example, value, onChange }) {
  return (
    <label className="field" htmlFor={name}>
      <span>{label} <span className="unit">({unit})</span></span>
      <input
        id={name}
        name={name}
        type="number"
        min="0.01"
        step="any"
        inputMode="decimal"
        placeholder={example}
        value={value}
        onChange={onChange}
        required
      />
    </label>
  );
}

function PriceBreakdown({ result, loading }) {
  return (
    <section className="panel quote-panel" aria-labelledby="quote-heading" aria-live="polite">
      <div className="quote-header">
        <h2 id="quote-heading">Delivery estimate</h2>
        <p>Estimated total</p>
        <strong className="quote-total">{result ? formatPrice(result.totalPrice) : '—'}</strong>
      </div>

      {result ? (
        <div className="quote-body">
          <h3>Pricing breakdown</h3>
          <dl className="breakdown">
            <dt>Category</dt><dd>{CATEGORY_LABELS[result.category]}</dd>
            <dt>Actual weight</dt><dd>{result.actualWeight} kg</dd>
            <dt>Volumetric weight</dt><dd>{result.volumetricWeight} kg</dd>
            <dt>Chargeable weight</dt><dd>{result.chargeableWeight} kg</dd>
            <dt>Base charge</dt><dd>{formatPrice(result.baseCharge)}</dd>
            <dt>Weight charge</dt><dd>{formatPrice(result.weightCharge)}</dd>
            <dt>Oversized surcharge</dt><dd>{formatPrice(result.oversizedSurcharge)}</dd>
          </dl>
        </div>
      ) : (
        <div className="quote-body">
          <h3>{loading ? 'Calculating your price' : 'Your breakdown will appear here'}</h3>
          <p>{loading
            ? 'The estimate is on its way.'
            : 'Calculate a price to see the weight used for billing and a breakdown of the charges.'}</p>
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previousForm) => ({ ...previousForm, [name]: value }));
  }

  async function calculatePrice(event) {
    event.preventDefault();
    setResult(null);
    setError('');
    setLoading(true);

    // Form inputs are strings, but the API expects numbers for measurements.
    const parcel = {
      category: form.category,
      weight: Number(form.weight),
      length: Number(form.length),
      width: Number(form.width),
      height: Number(form.height),
    };

    try {
      const response = await fetch(API_URL + '/api/parcels/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parcel),
      });
      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        const messages = Object.values(data).join(', ');
        setError(messages || 'Unable to calculate the price. Please try again.');
      }
    } catch {
      setError('Could not get an estimate. Check that the pricing server is running and try again.');
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setResult(null);
    setError('');
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>Parcel pricing</h1>
        <p>Find out how much your parcel will cost to send.</p>
      </header>

      <div className="calculator">
        <section className="panel form-panel" aria-labelledby="parcel-heading">
          <h2 id="parcel-heading">Parcel details</h2>
          <p>Use the weight and dimensions of the packed parcel.</p>

          <form onSubmit={calculatePrice}>
            <fieldset className="form-fields" disabled={loading}>
              <label className="field" htmlFor="category">
                <span>Parcel category</span>
                <select id="category" name="category" value={form.category} onChange={handleChange}>
                  <option value="DOCUMENT">Document</option>
                  <option value="NORMAL">Normal</option>
                  <option value="FRAGILE">Fragile</option>
                </select>
              </label>

              <MeasurementInput name="weight" label="Weight" unit="kg" example="e.g. 2.5"
                value={form.weight} onChange={handleChange} />

              <fieldset className="dimensions">
                <legend>Dimensions</legend>
                <div className="dimension-fields">
                  <MeasurementInput name="length" label="Length" unit="cm" example="70"
                    value={form.length} onChange={handleChange} />
                  <MeasurementInput name="width" label="Width" unit="cm" example="30"
                    value={form.width} onChange={handleChange} />
                  <MeasurementInput name="height" label="Height" unit="cm" example="20"
                    value={form.height} onChange={handleChange} />
                </div>
                <p className="hint">A side longer than 50 cm adds an oversized surcharge.</p>
              </fieldset>

              <div className="actions">
                <button type="submit" className="primary-button">
                  {loading ? 'Calculating…' : 'Calculate price'}
                </button>
                <button type="button" className="reset-button" onClick={resetForm}>Reset</button>
              </div>
            </fieldset>

            {error && <p className="error-message" role="alert">{error}</p>}
          </form>
        </section>

        <PriceBreakdown result={result} loading={loading} />
      </div>
    </main>
  );
}
