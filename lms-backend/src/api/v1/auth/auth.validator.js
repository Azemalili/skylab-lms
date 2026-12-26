// src/api/v1/auth/auth.validator.js
function validateLogin(body) {
  const email = (body.email || '').trim();
  const password = (body.password || '').trim();

  if (!email || !password) {
    return 'Email and password are required.';
  }

  return null;
}

function validateInvite(body) {
  const email = (body.email || '').trim();
  const role = (body.role || '').trim();
  const name = (body.name || '').trim();

  if (!email || !role || !name) {
    return 'Name, email and role are required.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Invalid email address.';
  }

  return null;
}

function validateSetPassword(body) {
  const token = (body.token || '').trim();
  const password = (body.password || '').trim();

  if (!token || !password) {
    return 'Token and password are required.';
  }

  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }

  return null;
}

function validateProfile(body) {
  const firstName = (body.first_name || '').trim();
  const lastName = (body.last_name || '').trim();
  if (!firstName || !lastName) return 'First name and surname are required.';
  if (firstName.length > 100 || lastName.length > 100) return 'Names cannot exceed 100 characters.';
  return null;
}

function validateChangePassword(body) {
  const currentPassword = (body.current_password || '').trim();
  const newPassword = (body.new_password || '').trim();
  if (!currentPassword || !newPassword) return 'Current password and new password are required.';
  if (newPassword.length < 8) return 'New password must be at least 8 characters.';
  if (currentPassword === newPassword) return 'New password must be different from the current password.';
  return null;
}

module.exports = {
  validateLogin,
  validateInvite,
  validateSetPassword,
  validateProfile,
  validateChangePassword,
};
