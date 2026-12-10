// This file shows the calculator, sends parcel details to the API, and displays the reply.
import { useState } from 'react';
// Load the styles for the form and price breakdown.
import './App.css';

// Use the configured API address or connect to the local backend.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Keep the starting values together so Reset can reuse them.
const EMPTY_FORM = {
  // Start with the category for an ordinary parcel.
  category: 'NORMAL',
  // Leave the scale weight empty until the user enters it.
  weight: '',
  // Leave the length empty until the user measures it.
  length: '',
  // Leave the width empty until the user measures it.
  width: '',
  // Leave the height empty until the user measures it.
  height: '',
};

// Keep readable labels for the category codes returned by the API.
const CATEGORY_LABELS = {
  // Show a readable name for paperwork.
  DOCUMENT: 'Document',
  // Show a readable name for an ordinary parcel.
  NORMAL: 'Normal',
  // Show a readable name for a parcel with breakable items.
  FRAGILE: 'Fragile',
};

// Use one formatter to display money consistently.
const PRICE_FORMAT = new Intl.NumberFormat('en-LK', {
  // Always show two decimal places for prices, even for whole rupees.
  minimumFractionDigits: 2,
  // Round displayed prices to two decimal places.
  maximumFractionDigits: 2,
});

// Put the rupee label in front of the formatted amount.
function formatPrice(amount) {
  return 'Rs. ' + PRICE_FORMAT.format(amount);
}

// All four measurements follow the same input rules.
function MeasurementInput({ name, label, unit, example, value, onChange }) {
  return (
    <label className="field" htmlFor={name}>
      <span>{label} <span className="unit">({unit})</span></span>
      {/* Let the user enter a measurement. */}
      <input
        // Give this input an ID so its label can point to it.
        id={name}
        // Use this key when saving the value in the form.
        name={name}
        // Ask the browser to accept a number.
        type="number"
        // Require at least 0.01 before submitting.
        min="0.01"
        // Allow decimal measurements.
        step="any"
        // Suggest a decimal keyboard on phones.
        inputMode="decimal"
        // Show an example when the input is empty.
        placeholder={example}
        // Display the current value stored by React.
        value={value}
        // Save the new value when the user types.
        onChange={onChange}
        // Ask the browser to check that this field is filled in.
        required
      />
    </label>
  );
}

// Keep the estimate and its charge details together.
function PriceBreakdown({ result, loading }) {
  return (
    <section className="panel quote-panel" aria-labelledby="quote-heading" aria-live="polite">
      {/* Put the total where the user can find it quickly. */}
      <div className="quote-header">
        <h2 id="quote-heading">Delivery estimate</h2>
        <p>Estimated total</p>
        <strong className="quote-total">{result ? formatPrice(result.totalPrice) : '—'}</strong>
      </div>

      {/* Show the breakdown once the API returns a price. */}
      {result ? (
        <div className="quote-body">
          <h3>Pricing breakdown</h3>
          {/* Pair each label with its weight or charge. */}
          <dl className="breakdown">
            {/* Show which category was used to look up the price. */}
            <dt>Category</dt><dd>{CATEGORY_LABELS[result.category]}</dd>
            {/* Show the weight measured on a scale. */}
            <dt>Actual weight</dt><dd>{result.actualWeight} kg</dd>
            {/* Show the weight calculated from the parcel size. */}
            <dt>Volumetric weight</dt><dd>{result.volumetricWeight} kg</dd>
            {/* Show the rounded weight used to calculate the weight charge. */}
            <dt>Chargeable weight</dt><dd>{result.chargeableWeight} kg</dd>
            {/* Show the starting fee for the selected category. */}
            <dt>Base charge</dt><dd>{formatPrice(result.baseCharge)}</dd>
            {/* Show the fee for the kilograms counted for billing. */}
            <dt>Weight charge</dt><dd>{formatPrice(result.weightCharge)}</dd>
            {/* Show the extra fee when any side is longer than 50 cm. */}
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

// Make this component available to the React startup file.
export default function App() {
  // Remember what the user has entered and selected.
  const [form, setForm] = useState(EMPTY_FORM);
  // Keep the API reply so React can show the estimate.
  const [result, setResult] = useState(null);
  // Keep any error message so the user knows what went wrong.
  const [error, setError] = useState('');
  // Remember whether the request is still running.
  const [loading, setLoading] = useState(false);

  // Update the form when a user types or chooses a category.
  function handleChange(event) {
    // Read which input changed and the new value it contains.
    const { name, value } = event.target;
    // Copy the last form and update the field that changed.
    setForm((previousForm) => ({ ...previousForm, [name]: value }));
  }

  // Send the parcel data and wait for the server's reply.
  async function calculatePrice(event) {
    // Keep the browser on this page when the form is submitted.
    event.preventDefault();
    // Clear the old estimate so the screen shows the current request.
    setResult(null);
    // Clear the old message before showing a new state.
    setError('');
    // Mark the request as running so the form cannot submit a duplicate.
    setLoading(true);

    // Form inputs are strings, but the API expects numbers for measurements.
    const parcel = {
      // Send the selected category code so the API can look up the starting fee.
      category: form.category,
      // Convert the weight to a number because the API expects numbers.
      weight: Number(form.weight),
      // Convert the length to a number because the API expects numbers.
      length: Number(form.length),
      // Convert the width to a number because the API expects numbers.
      width: Number(form.width),
      // Convert the height to a number because the API expects numbers.
      height: Number(form.height),
    };

    try {
      // Send the parcel details to the pricing endpoint.
      const response = await fetch(API_URL + '/api/parcels/calculate', {
        // Use POST to send the details in the request body.
        method: 'POST',
        // Tell the server that the body contains JSON.
        headers: { 'Content-Type': 'application/json' },
        // Turn the parcel object into JSON text for the request.
        body: JSON.stringify(parcel),
      });
      // Read the JSON reply as a JavaScript value.
      const data = await response.json();

      // Check whether the server accepted the request.
      if (response.ok) {
        // Save the returned breakdown so React can display it.
        setResult(data);
      } else {
        // Join the server's error messages into one line for the form.
        const messages = Object.values(data).join(', ');
        // Show the server's explanation or a fallback when it sends no message.
        setError(messages || 'Unable to calculate the price. Please try again.');
      }
    } catch {
      // Show useful feedback when the server cannot be reached or its reply cannot be read.
      setError('Could not get an estimate. Check that the pricing server is running and try again.');
    } finally {
      // Let the user use the form again after the request ends.
      setLoading(false);
    }
  }

  // Restore the form and clear feedback when Reset is clicked.
  function resetForm() {
    // Restore the default category and empty measurements.
    setForm(EMPTY_FORM);
    // Clear the old estimate so the screen shows the current request.
    setResult(null);
    // Clear the old message before showing a new state.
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

          {/* Send the parcel details when the user submits the form. */}
          <form onSubmit={calculatePrice}>
            {/* Lock the controls during the request to prevent double submission. */}
            <fieldset className="form-fields" disabled={loading}>
              <label className="field" htmlFor="category">
                <span>Parcel category</span>
                <select id="category" name="category" value={form.category} onChange={handleChange}>
                  <option value="DOCUMENT">Document</option>
                  <option value="NORMAL">Normal</option>
                  <option value="FRAGILE">Fragile</option>
                </select>
              </label>

              {/* Use the shared input so this measurement gets the same checks as the others. */}
              <MeasurementInput name="weight" label="Weight" unit="kg" example="e.g. 2.5"
                // Display the current value stored by React.
                value={form.weight} onChange={handleChange} />

              {/* Group the three measurements together. */}
              <fieldset className="dimensions">
                <legend>Dimensions</legend>
                <div className="dimension-fields">
                  {/* Use the shared input so this measurement gets the same checks as the others. */}
                  <MeasurementInput name="length" label="Length" unit="cm" example="70"
                    // Display the current value stored by React.
                    value={form.length} onChange={handleChange} />
                  {/* Use the shared input so this measurement gets the same checks as the others. */}
                  <MeasurementInput name="width" label="Width" unit="cm" example="30"
                    // Display the current value stored by React.
                    value={form.width} onChange={handleChange} />
                  {/* Use the shared input so this measurement gets the same checks as the others. */}
                  <MeasurementInput name="height" label="Height" unit="cm" example="20"
                    // Display the current value stored by React.
                    value={form.height} onChange={handleChange} />
                </div>
                <p className="hint">A side longer than 50 cm adds an oversized surcharge.</p>
              </fieldset>

              <div className="actions">
                {/* Run the calculation when the user clicks this button. */}
                <button type="submit" className="primary-button">
                  {loading ? 'Calculating…' : 'Calculate price'}
                </button>
                {/* Reset without submitting the form. */}
                <button type="button" className="reset-button" onClick={resetForm}>Reset</button>
              </div>
            </fieldset>

            {/* Show feedback only when there is an error. */}
            {error && <p className="error-message" role="alert">{error}</p>}
          </form>
        </section>

        {/* Give the estimate panel the latest result and loading state. */}
        <PriceBreakdown result={result} loading={loading} />
      </div>
    </main>
  );
}
