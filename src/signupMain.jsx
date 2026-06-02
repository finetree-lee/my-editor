import { configureStore } from '@reduxjs/toolkit';
import signupReducer, { resetSignup, signupInitialState, updateField } from './store/signupSlice';
import './signup.css';

const storageKey = 'my-editor-signup-state';

const loadSignupState = () => {
  try {
    const saved = sessionStorage.getItem(storageKey);
    return saved ? { ...signupInitialState, ...JSON.parse(saved) } : signupInitialState;
  } catch {
    return signupInitialState;
  }
};

const store = configureStore({
  reducer: {
    signup: signupReducer,
  },
  preloadedState: {
    signup: loadSignupState(),
  },
});

store.subscribe(() => {
  sessionStorage.setItem(storageKey, JSON.stringify(store.getState().signup));
});

const goToStep = (targetStep) => {
  window.location.href = `/signup-step${targetStep}.html`;
};

const getFieldValue = (field) => {
  if (field.type === 'checkbox') return field.checked;
  return field.value;
};

const setFieldValue = (field, value) => {
  if (field.type === 'checkbox') {
    field.checked = Boolean(value);
    return;
  }

  field.value = value ?? '';
};

const syncFormToStore = (form) => {
  Array.from(form.elements)
    .filter((field) => field.name)
    .forEach((field) => {
      store.dispatch(updateField({ field: field.name, value: getFieldValue(field) }));
    });
};

const renderForm = (form) => {
  const signup = store.getState().signup;

  Array.from(form.elements)
    .filter((field) => field.name)
    .forEach((field) => setFieldValue(field, signup[field.name]));

  form.querySelectorAll('[data-count-target]').forEach((field) => {
    const target = document.getElementById(field.dataset.countTarget);
    if (target) target.textContent = String((signup[field.name] || '').length);
  });

  form.querySelectorAll('[data-summary-field]').forEach((field) => {
    const value = signup[field.dataset.summaryField];
    field.textContent = value || '-';
  });

  form.querySelectorAll('[data-next-button]').forEach((button) => {
    const isStepOne = Boolean(form.elements.agreedToPrivacyStorage);
    const isStepTwo = Boolean(form.elements.name);
    button.disabled =
      (isStepOne && !signup.agreedToPrivacyStorage) ||
      (isStepTwo && !signup.name.trim());
  });
};

const form = document.querySelector('[data-signup-form]');

if (form) {
  renderForm(form);

  form.addEventListener('input', () => {
    syncFormToStore(form);
    renderForm(form);
  });

  form.addEventListener('change', () => {
    syncFormToStore(form);
    renderForm(form);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    syncFormToStore(form);

    if (form.dataset.complete !== undefined) {
      alert('회원가입 완료');
      store.dispatch(resetSignup());
      return;
    }

    goToStep(form.dataset.nextStep);
  });

  form.querySelectorAll('[data-prev-step]').forEach((button) => {
    button.addEventListener('click', () => {
      syncFormToStore(form);
      goToStep(button.dataset.prevStep);
    });
  });
}
