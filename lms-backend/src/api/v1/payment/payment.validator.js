// src/api/v1/payment/payment.validator.js
const allowedMethods = ['cash', 'bank_transfer', 'card'];

function validateCreate(body) {
  for (const field of ['enrollment_id', 'amount', 'payment_date', 'method']) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }

  if (!allowedMethods.includes(body.method)) {
    return 'Invalid payment method.';
  }

  if (parseFloat(body.amount) <= 0) {
    return 'Amount must be greater than 0.';
  }

  return null;
}

function validateBulk(body) {
  if (!body.payments || !Array.isArray(body.payments)) {
    return 'payments array is required.';
  }

  for (let i = 0; i < body.payments.length; i++) {
    const p = body.payments[i];

    for (const field of ['enrollment_id', 'amount', 'payment_date', 'method']) {
      if (!p[field]) {
        return `payments[${i}].${field} is required.`;
      }
    }

    if (!allowedMethods.includes(p.method)) {
      return `payments[${i}].method is invalid.`;
    }

    if (parseFloat(p.amount) <= 0) {
      return `payments[${i}].amount must be greater than 0.`;
    }
  }

  return null;
}

module.exports = {
  validateCreate,
  validateBulk,
};