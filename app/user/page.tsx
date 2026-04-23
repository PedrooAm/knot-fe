 'use client';
import { useEffect, useState } from "react";
import { User } from "../../src/types/interfaces/user";
import { getUsers } from "../../src/services/apiServices";

export default function UserDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="text-red-500 font-bold">Failed to connect  {error}</div>;

  return (
    <div className="p-4">
      <h2 className="text-xl mb-4">Users from KNOT-BE</h2>
      <ul className="space-y-2">
        {users.map((user) => (
          <li key={user.id} className="border p-2 rounded shadow-sm">
            {user.name} — <span className="text-zinc-500">{user.email}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}