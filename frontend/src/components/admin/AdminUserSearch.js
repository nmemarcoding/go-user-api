import { useEffect, useRef, useState } from 'react';
import Input from '../forms/Input';
import { getAdminUsers } from '../../services/adminService';

function AdminUserSearch({ selectedUserIds = [], onSelectionChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchTimeout = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    setIsSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const result = await getAdminUsers(1, 10, { search: searchQuery });
        setSearchResults(result.users || []);
        setShowDropdown(true);
      } catch (error) {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [searchQuery]);

  const toggleUser = (userId) => {
    const newSelection = selectedUserIds.includes(userId)
      ? selectedUserIds.filter((id) => id !== userId)
      : [...selectedUserIds, userId];
    onSelectionChange(newSelection);
  };

  return (
    <div className="space-y-3" ref={containerRef}>
      <div className="relative">
        <Input
          id="admin-broadcast-user-search"
          label="Search Users"
          placeholder="Search by name or email..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          helperText="Start typing to search for users"
        />

        {showDropdown && searchQuery.trim() && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-border bg-surface shadow-lg">
            {isSearching ? (
              <div className="flex items-center justify-center p-4">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary" />
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-4 text-center text-sm text-text-muted">No users found</div>
            ) : (
              <div className="divide-y divide-border">
                {searchResults.map((user) => (
                  <label
                    key={user.id}
                    className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-background"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(user.id)}
                      onChange={() => toggleUser(user.id)}
                      className="h-4 w-4 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{user.name || 'Unknown'}</p>
                      <p className="text-xs text-text-muted truncate">{user.email}</p>
                    </div>
                    <span className="text-xs text-text-muted">##{user.id}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedUserIds.length > 0 && (
        <div className="rounded-2xl bg-background px-4 py-3">
          <p className="text-sm font-semibold text-text-primary mb-2">
            Selected users ({selectedUserIds.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedUserIds.map((userId) => {
              const user = searchResults.find((u) => u.id === userId);
              return (
                <div
                  key={userId}
                  className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm"
                >
                  <span className="text-primary">{user?.name || `User #${userId}`}</span>
                  <button
                    type="button"
                    onClick={() => toggleUser(userId)}
                    className="text-primary hover:opacity-70"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUserSearch;
