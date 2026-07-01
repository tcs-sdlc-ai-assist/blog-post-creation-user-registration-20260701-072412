import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import RouteGuard from '../RouteGuard';
import { AuthContext } from '../../context/AuthContext';

// Helper component to show location state for unauthorized
function UnauthorizedMessage() {
  const location = useLocation();
  return (
    <div>
      Unauthorized
      {location.state && location.state.unauthorized && <span> (redirected)</span>}
    </div>
  );
}

describe('RouteGuard', () => {
  it('renders children when user is authenticated', () => {
    const user = { username: 'testuser' };
    const Protected = () => <div>Protected Content</div>;
    const { getByText } = render(
      <AuthContext.Provider value={{ user }}>
        <MemoryRouter initialEntries={['/protected']}>
          <Routes>
            <Route
              path="/protected"
              element={
                <RouteGuard>
                  <Protected />
                </RouteGuard>
              }
            />
            <Route path="/" element={<div>Home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
    expect(getByText('Protected Content')).toBeInTheDocument();
  });

  it('redirects to home with unauthorized state when user is not authenticated', () => {
    const Protected = () => <div>Protected Content</div>;
    const { getByText } = render(
      <AuthContext.Provider value={{ user: null }}>
        <MemoryRouter initialEntries={['/protected']}>
          <Routes>
            <Route
              path="/protected"
              element={
                <RouteGuard>
                  <Protected />
                </RouteGuard>
              }
            />
            <Route path="/" element={<UnauthorizedMessage />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
    expect(getByText(/Unauthorized/)).toBeInTheDocument();
    expect(getByText(/redirected/)).toBeInTheDocument();
  });
});