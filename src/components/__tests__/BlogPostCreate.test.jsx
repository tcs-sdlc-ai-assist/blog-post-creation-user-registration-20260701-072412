import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import BlogPostCreate from '../BlogPostCreate';
import { AuthContext } from '../../context/AuthContext';
import * as localStorageUtils from '../../utils/localStorageUtils';

// Mock navigate from react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock AvatarSelector to avoid image loading
jest.mock('../AvatarSelector', () => (props) => (
  <div data-testid="avatar-selector" />
));

describe('BlogPostCreate', () => {
  const user = {
    username: 'testuser',
    avatar: '/avatars/user1.png',
    role: 'user',
  };

  beforeEach(() => {
    // Clear mocks and localStorage before each test
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  it('renders form fields and submit button', () => {
    render(
      <AuthContext.Provider value={{ user }}>
        <BlogPostCreate />
      </AuthContext.Provider>
    );
    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Content/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Post/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    render(
      <AuthContext.Provider value={{ user }}>
        <BlogPostCreate />
      </AuthContext.Provider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Create Post/i }));
    await waitFor(() => {
      expect(screen.getByText(/Title is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Content is required/i)).toBeInTheDocument();
    });
  });

  it('shows validation error for title/content length', async () => {
    render(
      <AuthContext.Provider value={{ user }}>
        <BlogPostCreate />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Title/i), {
      target: { value: 'a'.repeat(101) },
    });
    fireEvent.change(screen.getByLabelText(/Content/i), {
      target: { value: 'b'.repeat(2001) },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Post/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Title must be at most 100 characters/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Content must be at most 2000 characters/i)
      ).toBeInTheDocument();
    });
  });

  it('sanitizes input to prevent XSS', async () => {
    const addBlogPostSpy = jest.spyOn(localStorageUtils, 'addBlogPost');
    render(
      <AuthContext.Provider value={{ user }}>
        <BlogPostCreate />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Title/i), {
      target: { value: '<script>alert(1)</script>Title' },
    });
    fireEvent.change(screen.getByLabelText(/Content/i), {
      target: { value: '<img src=x onerror=alert(2) />Content' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Post/i }));
    await waitFor(() => {
      expect(addBlogPostSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.not.stringContaining('<script>'),
          content: expect.not.stringContaining('<img'),
        })
      );
    });
  });

  it('calls addBlogPost and navigates on valid submit', async () => {
    const addBlogPostSpy = jest.spyOn(localStorageUtils, 'addBlogPost');
    render(
      <AuthContext.Provider value={{ user }}>
        <BlogPostCreate />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Title/i), {
      target: { value: 'Valid Title' },
    });
    fireEvent.change(screen.getByLabelText(/Content/i), {
      target: { value: 'Valid content for the blog post.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Post/i }));
    await waitFor(() => {
      expect(addBlogPostSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Valid Title',
          content: 'Valid content for the blog post.',
          author: expect.objectContaining({
            username: user.username,
            avatar: user.avatar,
          }),
        })
      );
    });
  });
});