import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import UserRegistration from '../UserRegistration';
import { AuthContext } from '../../context/AuthContext';
import * as localStorageUtils from '../../utils/localStorageUtils';

// Mock navigate from react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock AvatarSelector to avoid image loading
jest.mock('../AvatarSelector', () => (props) => (
  <div data-testid="avatar-selector">
    <button
      type="button"
      onClick={() => props.onChange('/avatars/user1.png')}
      disabled={props.disabled}
    >
      Select Avatar
    </button>
  </div>
));

describe('UserRegistration', () => {
  const loginMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  it('renders registration form fields', () => {
    render(
      <AuthContext.Provider value={{ login: loginMock }}>
        <UserRegistration />
      </AuthContext.Provider>
    );
    expect(screen.getByLabelText(/Username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Select an Avatar/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Register/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    render(
      <AuthContext.Provider value={{ login: loginMock }}>
        <UserRegistration />
      </AuthContext.Provider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));
    await waitFor(() => {
      expect(screen.getByText(/Username is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Avatar selection is required/i)).toBeInTheDocument();
    });
  });

  it('shows validation error for invalid username', async () => {
    render(
      <AuthContext.Provider value={{ login: loginMock }}>
        <UserRegistration />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: 'ab' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByText(/Select Avatar/i));
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Username must be 3-32 characters/i)
      ).toBeInTheDocument();
    });
  });

  it('shows validation error for short password', async () => {
    render(
      <AuthContext.Provider value={{ login: loginMock }}>
        <UserRegistration />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: 'validuser' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByText(/Select Avatar/i));
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Password must be at least 6 characters/i)
      ).toBeInTheDocument();
    });
  });

  it('shows validation error if username is already taken', async () => {
    // Pre-populate a user
    window.localStorage.setItem(
      'users',
      JSON.stringify([
        {
          username: 'existinguser',
          password: 'password123',
          avatar: '/avatars/user1.png',
          role: 'user',
        },
      ])
    );
    render(
      <AuthContext.Provider value={{ login: loginMock }}>
        <UserRegistration />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: 'existinguser' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByText(/Select Avatar/i));
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));
    await waitFor(() => {
      expect(screen.getByText(/Username is already taken/i)).toBeInTheDocument();
    });
  });

  it('sanitizes input to prevent XSS', async () => {
    const addUserSpy = jest.spyOn(localStorageUtils, 'addUser');
    render(
      <AuthContext.Provider value={{ login: loginMock }}>
        <UserRegistration />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: '<script>alert(1)</script>user' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: '<img src=x onerror=alert(2) />password' },
    });
    fireEvent.click(screen.getByText(/Select Avatar/i));
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));
    await waitFor(() => {
      expect(addUserSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          username: expect.not.stringContaining('<script>'),
          password: expect.not.stringContaining('<img'),
        })
      );
    });
  });

  it('calls addUser and login on valid registration', async () => {
    const addUserSpy = jest.spyOn(localStorageUtils, 'addUser');
    render(
      <AuthContext.Provider value={{ login: loginMock }}>
        <UserRegistration />
      </AuthContext.Provider>
    );
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: 'newuser' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'securepassword' },
    });
    fireEvent.click(screen.getByText(/Select Avatar/i));
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));
    await waitFor(() => {
      expect(addUserSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          username: 'newuser',
          password: 'securepassword',
          avatar: '/avatars/user1.png',
        })
      );
      expect(loginMock).toHaveBeenCalled();
    });
  });
});