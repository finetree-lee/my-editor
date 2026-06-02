import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  agreedToPrivacyStorage: false,
  name: '',
  email: '',
  phone: '',
  bio: '',
};

const signupSlice = createSlice({
  name: 'signup',
  initialState,
  reducers: {
    setAgreement: (state, action) => {
      state.agreedToPrivacyStorage = action.payload;
    },
    updateField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    resetSignup: () => initialState,
  },
});

export const { resetSignup, setAgreement, updateField } = signupSlice.actions;
export { initialState as signupInitialState };
export default signupSlice.reducer;
