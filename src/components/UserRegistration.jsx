import React, { useState, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AvatarSelector from './AvatarSelector';
import { addUser, getUserByUsername } from '../utils/localStorageUtils';
import { validateRegistration, sanitizeInput } from '../utils/validationUtils';
import { AuthContext } from '../context/AuthContext';

/**
 * UserRegistration
 * Registration form for new users with validation, avatar selection, and localStorage persistence.
 * On successful registration, logs in the user via AuthContext.
 */
function UserRegistration() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  // Controlled form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // For accessibility: focus error summary on validation fail
  const errorSummaryRef = useRef(null);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Sanitize input
    const sanitizedUsername = sanitizeInput(username);
    const sanitizedPassword = sanitizeInput(password);

    // Validate input
    const validationErrors = validateRegistration({
      username: sanitizedUsername,
      password: sanitizedPassword,
      avatar,
      getUserByUsername,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitting(false);
      setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 0);
      return;
    }

    // Compose user object
    const user = {
      username: sanitizedUsername,
      password: sanitizedPassword, // In real apps, hash passwords!
      avatar,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    try {
      addUser(user);
      // Log in the user and redirect to home
      login(user);
      navigate('/');
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to register user:', err);
      setErrors({ general: 'An unexpected error occurred. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="register-title" className="w-full max-w-md mx-auto">
      <h2 id="register-title" className="text-2xl font-bold mb-6">
        Register
      </h2>
      {errors.general && (
        <div
          className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded"
          role="alert"
          tabIndex={-1}
          ref={errorSummaryRef}
        >
          {errors.general}
        </div>
      )}
      {Object.keys(errors).length > 0 && !errors.general && (
        <div
          className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded"
          role="alert"
          aria-live="assertive"
          tabIndex={-1}
          ref={errorSummaryRef}
        >
          <ul className="list-disc pl-5">
            {Object.entries(errors).map(
              ([field, msg]) =>
                field !== 'general' && (
                  <li key={field}>
                    <span className="font-semibold capitalize">{field}:</span> {msg}
                  </li>
                )
            )}
          </ul>
        </div>
      )}
      <form
        className="bg-white shadow rounded p-6 flex flex-col gap-5"
        onSubmit={handleSubmit}
        noValidate
        aria-describedby={Object.keys(errors).length > 0 ? 'form-errors' : undefined}
      >
        {/* Username Field */}
        <div className="flex flex-col gap-1">
          <label htmlFor="username" className="font-medium text-gray-700">
            Username <span className="text-red-600">*</span>
          </label>
          <input
            id="username"
            name="username"
            type="text"
            className={`border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
              errors.username ? 'border-red-400' : 'border-gray-300'
            }`}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={32}
            required
            aria-invalid={!!errors.username}
            aria-describedby={errors.username ? 'username-error' : undefined}
            autoFocus
            autoComplete="username"
          />
          <div className="flex justify-between items-center">
            {errors.username && (
              <span id="username-error" className="text-red-600 text-sm">
                {errors.username}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">
              {username.length}/32
            </span>
          </div>
        </div>
        {/* Password Field */}
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="font-medium text-gray-700">
            Password <span className="text-red-600">*</span>
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className={`border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
              errors.password ? 'border-red-400' : 'border-gray-300'
            }`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={64}
            required
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
            autoComplete="new-password"
          />
          <div className="flex justify-between items-center">
            {errors.password && (
              <span id="password-error" className="text-red-600 text-sm">
                {errors.password}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">
              {password.length}/64
            </span>
          </div>
        </div>
        {/* Avatar Selector */}
        <div className="flex flex-col gap-1">
          <label htmlFor="avatar" className="font-medium text-gray-700">
            Select an Avatar <span className="text-red-600">*</span>
          </label>
          <AvatarSelector
            value={avatar}
            onChange={setAvatar}
            aria-label="Select your avatar"
          />
          {errors.avatar && (
            <span id="avatar-error" className="text-red-600 text-sm">
              {errors.avatar}
            </span>
          )}
        </div>
        {/* Submit Button */}
        <div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 transition disabled:opacity-60"
            disabled={submitting}
            aria-disabled={submitting}
          >
            {submitting ? 'Registering...' : 'Register'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default UserRegistration;