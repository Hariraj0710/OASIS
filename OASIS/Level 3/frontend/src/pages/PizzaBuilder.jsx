import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import userApi from '../api/axios';

const STEPS = [
  { key: 'base', label: 'Base', multi: false },
  { key: 'sauce', label: 'Sauce', multi: false },
  { key: 'cheese', label: 'Cheese', multi: false },
  { key: 'vegetable', label: 'Veggies', multi: true },
];

const PizzaBuilder = () => {
  const navigate = useNavigate();
  const [options, setOptions] = useState(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [selection, setSelection] = useState({ base: null, sauce: null, cheese: null, vegetable: [] });

  useEffect(() => {
    userApi
      .get('/pizza/options')
      .then((res) => setOptions(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load pizza options'));
  }, []);

  if (error) return <div className="page container"><div className="alert alert-error">{error}</div></div>;
  if (!options) return <div className="page-loading">Loading pizza options...</div>;

  const currentStep = STEPS[step];
  const items = options[currentStep.key] || [];

  const toggleSelect = (item) => {
    if (!item.inStock) return;
    if (currentStep.multi) {
      const exists = selection.vegetable.some((v) => v._id === item._id);
      setSelection({
        ...selection,
        vegetable: exists
          ? selection.vegetable.filter((v) => v._id !== item._id)
          : [...selection.vegetable, item],
      });
    } else {
      setSelection({ ...selection, [currentStep.key]: item });
    }
  };

  const isSelected = (item) =>
    currentStep.multi
      ? selection.vegetable.some((v) => v._id === item._id)
      : selection[currentStep.key]?._id === item._id;

  const canProceed = currentStep.multi ? true : !!selection[currentStep.key];

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      navigate('/order-summary', { state: { selection } });
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="page-header" style={{ textAlign: 'center' }}>
          <h1>Build Your Pizza</h1>
          <p>Step {step + 1} of {STEPS.length}: Choose your {currentStep.label.toLowerCase()}</p>
        </div>

        <div className="stepper">
          {STEPS.map((s, i) => (
            <div key={s.key} style={{ display: 'flex', alignItems: 'center' }}>
              <div className={`step-dot ${i === step ? 'active' : i < step ? 'done' : ''}`}>
                {i < step ? '✓' : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        <div className="card">
          <div className="option-grid">
            {items.map((item) => (
              <div
                key={item._id}
                className={`option-card ${isSelected(item) ? 'selected' : ''} ${!item.inStock ? 'disabled' : ''}`}
                onClick={() => toggleSelect(item)}
              >
                {isSelected(item) && <div className="check">✓</div>}
                <div className="name">{item.name}</div>
                <div className="price">{item.price > 0 ? `+₹${item.price}` : 'Free'}</div>
                {!item.inStock && <div className="low-stock-tag">Out of stock</div>}
              </div>
            ))}
          </div>

          <div className="builder-nav">
            <button className="btn btn-outline" onClick={handleBack} disabled={step === 0}>← Back</button>
            <button className="btn btn-primary" onClick={handleNext} disabled={!canProceed}>
              {step === STEPS.length - 1 ? 'Review Order →' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PizzaBuilder;
