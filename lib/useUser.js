import { useEffect, useState } from 'react';

// undefined while loading, then null (signed out) or { email }.
export default function useUser() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    let live = true;
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((me) => live && setUser(me.signedIn ? { email: me.email } : null))
      .catch(() => live && setUser(null));
    return () => {
      live = false;
    };
  }, []);
  return user;
}
