import React from 'react';
import PropTypes from 'prop-types';

// Example avatar set (could be URLs or data URIs)
const AVATARS = [
  {
    value: '/avatars/user1.png',
    label: 'User 1',
    role: 'user',
  },
  {
    value: '/avatars/user2.png',
    label: 'User 2',
    role: 'user',
  },
  {
    value: '/avatars/mod1.png',
    label: 'Moderator',
    role: 'moderator',
  },
  {
    value: '/avatars/admin1.png',
    label: 'Admin',
    role: 'admin',
  },
];

/**
 * AvatarSelector
 * Displays a set of selectable avatars, optionally disabled (read-only).
 * Used in registration and post creation.
 */
function AvatarSelector({ value, onChange, disabled, ariaLabel }) {
  return (
    <div
      className="flex gap-4 items-center"
      role="radiogroup"
      aria-label={ariaLabel || 'Avatar selection'}
    >
      {AVATARS.map((avatar) => (
        <label
          key={avatar.value}
          className={`flex flex-col items-center cursor-pointer ${
            disabled ? 'opacity-60 cursor-not-allowed' : ''
          }`}
          tabIndex={disabled ? -1 : 0}
        >
          <input
            type="radio"
            name="avatar"
            value={avatar.value}
            checked={value === avatar.value}
            onChange={() => !disabled && onChange(avatar.value)}
            disabled={disabled}
            className="sr-only"
            aria-checked={value === avatar.value}
            aria-label={avatar.label}
            tabIndex={-1}
          />
          <img
            src={avatar.value}
            alt={avatar.label}
            className={`w-12 h-12 rounded-full border-2 ${
              value === avatar.value
                ? 'border-blue-500 ring-2 ring-blue-400'
                : 'border-gray-300'
            } ${disabled ? 'grayscale' : ''}`}
            draggable={false}
          />
          <span className="text-xs mt-1 text-gray-700">{avatar.label}</span>
        </label>
      ))}
    </div>
  );
}

AvatarSelector.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  ariaLabel: PropTypes.string,
};

AvatarSelector.defaultProps = {
  value: '',
  onChange: () => {},
  disabled: false,
  ariaLabel: 'Avatar selection',
};

export default AvatarSelector;