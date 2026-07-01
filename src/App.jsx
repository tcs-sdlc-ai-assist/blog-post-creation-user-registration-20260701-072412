import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import BlogPostCreate from './components/BlogPostCreate';
import BlogPostList from './components/BlogPostList';
import UserRegistration from './components/UserRegistration';
import RouteGuard from './components/RouteGuard';

// Main layout for consistent styling and accessibility
function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800" tabIndex={0}>
          Blog Platform
        </h1>
        <nav aria-label="Main Navigation">
          <ul className="flex gap-4">
            <li>
              <a
                href="/"
                className="text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-400 rounded"
              >
                Posts
              </a>
            </li>
            <li>
              <a
                href="/create"
                className="text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-400 rounded"
              >
                Create Post
              </a>
            </li>
            <li>
              <a
                href="/register"
                className="text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-400 rounded"
              >
                Register
              </a>
            </li>
          </ul>
        </nav>
      </header>
      <main className="flex-1 w-full max-w-3xl mx-auto p-4" tabIndex={-1}>
        {children}
      </main>
      <footer className="bg-white shadow p-4 text-center text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} Blog Platform. All rights reserved.
      </footer>
    </div>
  );
}

// Main App component with routing and context
function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<BlogPostList />} />
            <Route
              path="/create"
              element={
                <RouteGuard>
                  <BlogPostCreate />
                </RouteGuard>
              }
            />
            <Route path="/register" element={<UserRegistration />} />
            {/* Redirect unknown routes to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;