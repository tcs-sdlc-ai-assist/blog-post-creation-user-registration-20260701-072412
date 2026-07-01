import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getBlogPosts } from '../utils/localStorageUtils';

// Utility to format ISO date string to readable format
function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * BlogPostList
 * Displays the list of blog posts, updates immediately after creation.
 * Accessible, responsive, and secure.
 */
function BlogPostList() {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch posts from localStorage on mount and when storage changes
  useEffect(() => {
    // Handler for storage events (cross-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'blogPosts') {
        setPosts(getBlogPosts());
      }
    };
    setPosts(getBlogPosts());
    setLoading(false);
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Handler to refresh posts after new post creation (in same tab)
  useEffect(() => {
    const interval = setInterval(() => {
      setPosts(getBlogPosts());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section aria-labelledby="blog-list-title" className="w-full max-w-3xl mx-auto">
      <h2 id="blog-list-title" className="text-2xl font-bold mb-6">
        Blog Posts
      </h2>
      {loading ? (
        <div className="text-gray-500">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="text-gray-500">No blog posts yet. Be the first to create one!</div>
      ) : (
        <ul className="space-y-6">
          {posts
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map((post) => (
              <li
                key={post.id}
                className="bg-white shadow rounded p-5 flex flex-col gap-2"
                tabIndex={0}
                aria-label={`Blog post by ${post.author.username} titled ${post.title}`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <img
                    src={post.author.avatar}
                    alt={`${post.author.username}'s avatar`}
                    className="w-10 h-10 rounded-full border border-gray-300"
                  />
                  <div>
                    <span className="font-semibold text-gray-800">{post.author.username}</span>
                    <span className="ml-2 text-xs text-gray-400">
                      {post.author.role ? `(${post.author.role})` : ''}
                    </span>
                    <div className="text-xs text-gray-500">{formatDate(post.createdAt)}</div>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 break-words">{post.title}</h3>
                <div className="text-gray-800 whitespace-pre-line break-words">
                  {post.content}
                </div>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}

export default BlogPostList;