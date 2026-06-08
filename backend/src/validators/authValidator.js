const validator = require('validator');

const validateRegisterInput = (data) => {
  const errors = {};

  const name = data.name ? data.name.trim() : '';
  const email = data.email ? data.email.trim() : '';
  const password = data.password ? data.password : '';

  if (validator.isEmpty(name)) {
    errors.name = 'Name is required';
  }

  if (validator.isEmpty(email)) {
    errors.email = 'Email is required';
  } else if (!validator.isEmail(email)) {
    errors.email = 'Please provide a valid email address';
  }

  if (validator.isEmpty(password)) {
    errors.password = 'Password is required';
  } else {
    if (!validator.isLength(password, { min: 8 })) {
      errors.password = 'Password must be at least 8 characters long';
    }
    // Regex for: at least 1 uppercase, 1 lowercase, 1 digit, 1 special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!passwordRegex.test(password)) {
      errors.password = 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&#)';
    }
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0
  };
};

const validateLoginInput = (data) => {
  const errors = {};

  const email = data.email ? data.email.trim() : '';
  const password = data.password ? data.password : '';

  if (validator.isEmpty(email)) {
    errors.email = 'Email is required';
  } else if (!validator.isEmail(email)) {
    errors.email = 'Please provide a valid email address';
  }

  if (validator.isEmpty(password)) {
    errors.password = 'Password is required';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0
  };
};

module.exports = {
  validateRegisterInput,
  validateLoginInput
};
