import React, { useState, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { addBlogPost } from '../utils/localStorageUtils';
import { validateBlogPost, sanitizeInput } from '../utils/validationUtils';
import AvatarSelector from './AvatarSelector';

// Constants for validation
const TITLE_MAX_LENGTH = 100;
const CONTENT_MAX_LENGTH = 2000;

/**
 * BlogPostCreate
 * Form for authenticated users to create a blog post.
 * Handles validation, accessibility, and localStorage persistence.
 */
function BlogPostCreate() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Controlled form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  // Avatar is fixed to user's avatar, but could allow override if needed
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // For accessibility: focus error summary on validation fail
  const errorSummaryRef = useRef(null);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Validate and sanitize input
    const sanitizedTitle = sanitizeInput(title);
    const sanitizedContent = sanitizeInput(content);

    const validationErrors = validateBlogPost({
      title: sanitizedTitle,
      content: sanitizedContent,
      maxTitleLength: TITLE_MAX_LENGTH,
      maxContentLength: CONTENT_MAX_LENGTH,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitting(false);
      // Focus error summary for accessibility
      setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 0);
      return;
    }

    // Compose blog post object
    const post = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: sanitizedTitle,
      content: sanitizedContent,
      author: {
        username: user.username,
        avatar: avatar,
        role: user.role || 'user',
      },
      createdAt: new Date().toISOString(),
    };

    try {
      addBlogPost(post);
      // Optionally, show a success message or redirect
      navigate('/');
    } catch (err) {
      // Log error and show generic error message
      // eslint-disable-next-line no-console
      console.error('Failed to save blog post:', err);
      setErrors({ general: 'An unexpected error occurred. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  // For accessibility: handle keyboard navigation for avatar selector if enabled
  const handleAvatarChange = (selectedAvatar) => {
    setAvatar(selectedAvatar);
  };

  return (
    <section aria-labelledby="create-post-title" className="w-full max-w-2xl mx-auto">
      <h2 id="create-post-title" className="text-2xl font-bold mb-6">
        Create a New Blog Post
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
        {/* Title Field */}
        <div className="flex flex-col gap-1">
          <label htmlFor="title" className="font-medium text-gray-700">
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            className={`border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
              errors.title ? 'border-red-400' : 'border-gray-300'
            }`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={TITLE_MAX_LENGTH}
            required
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? 'title-error' : undefined}
            autoFocus
          />
          <div className="flex justify-between items-center">
            {errors.title && (
              <span id="title-error" className="text-red-600 text-sm">
                {errors.title}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">
              {title.length}/{TITLE_MAX_LENGTH}
            </span>
          </div>
        </div>
        {/* Content Field */}
        <div className="flex flex-col gap-1">
          <label htmlFor="content" className="font-medium text-gray-700">
            Content <span className="text-red-600">*</span>
          </label>
          <textarea
            id="content"
            name="content"
            className={`border rounded px-3 py-2 min-h-[120px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-400 ${
              errors.content ? 'border-red-400' : 'border-gray-300'
            }`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={CONTENT_MAX_LENGTH}
            required
            aria-invalid={!!errors.content}
            aria-describedby={errors.content ? 'content-error' : undefined}
          />
          <div className="flex justify-between items-center">
            {errors.content && (
              <span id="content-error" className="text-red-600 text-sm">
                {errors.content}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">
              {content.length}/{CONTENT_MAX_LENGTH}
            </span>
          </div>
        </div>
        {/* Avatar Display (read-only, but could allow override) */}
        <div className="flex items-center gap-3">
          <span className="font-medium text-gray-700">Your Avatar:</span>
          <AvatarSelector
            value={avatar}
            onChange={handleAvatarChange}
            disabled
            aria-label="Avatar (read-only)"
          />
        </div>
        {/* Submit Button */}
        <div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 transition disabled:opacity-60"
            disabled={submitting}
            aria-disabled={submitting}
          >
            {submitting ? 'Posting...' : 'Create Post'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default BlogPostCreate;