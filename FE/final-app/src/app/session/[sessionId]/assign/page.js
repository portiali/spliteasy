"use client";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_SESSION } from "@/graphql/queries/getSession";
import { ASSIGN_ITEMS } from "@/graphql/mutations/assignItems";
import { CREATE_ITEM } from "@/graphql/mutations/createItem";
import { useParams, useRouter } from "next/navigation";

export default function AssignPage() {
  const { sessionId } = useParams();
  const router = useRouter();
  const { data, loading, error } = useQuery(GET_SESSION, {
    variables: { sessionId },
  });

  const [assignItems] = useMutation(ASSIGN_ITEMS);
  const [createItem] = useMutation(CREATE_ITEM, {
    refetchQueries: [{ query: GET_SESSION, variables: { sessionId } }],
  });

  const [assignment, setAssignment] = useState({}); // { itemId: userId }
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");

  useEffect(() => {
    setAssignment({});
  }, [sessionId]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">Error: {error.message}</p>;

  const { items, members } = data.getSession;

  const handleChange = (itemId, userId) => {
    setAssignment((a) => ({ ...a, [itemId]: userId }));
  };

  const handleSubmit = async () => {
    const byMember = {};
    for (const it of items) {
      const uid = assignment[it.itemId];
      if (!uid) continue;
      byMember[uid] = byMember[uid] || [];
      byMember[uid].push(it.itemId);
    }

    await Promise.all(
      Object.entries(byMember).map(([memberId, assignedItems]) =>
        assignItems({
          variables: { sessionId, memberId, assignedItems },
        })
      )
    );
    router.push(`/session/${sessionId}/summary`);
  };

  const handleCreateItem = async () => {
    if (!newItemName || !newItemPrice) return;
    await createItem({
      variables: {
        sessionId,
        itemName: newItemName,
        itemPrice: parseFloat(newItemPrice),
      },
    });
    setNewItemName("");
    setNewItemPrice("");
  };

  return (
    <div className="p-6 max-w-xl mx-auto bg-white bg-opacity-90 rounded-lg shadow space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900">Assign Items</h2>

      {items.map((it) => (
        <div
          key={it.itemId}
          className="flex items-center justify-between text-gray-800"
        >
          <span>
            {it.itemName} — ${it.itemPrice.toFixed(2)}
          </span>
          <select
            value={assignment[it.itemId] || ""}
            onChange={(e) => handleChange(it.itemId, e.target.value)}
            className="border rounded px-2 py-1"
          >
            <option value="">—</option>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.userId}
              </option>
            ))}
          </select>
        </div>
      ))}

      <div className="space-y-2 pt-4 border-t">
        <h3 className="text-lg font-medium text-gray-700">Add an Item</h3>
        <input
          type="text"
          placeholder="Item name"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          className="w-full border rounded px-3 py-2"
        />
        <input
          type="number"
          placeholder="Price"
          value={newItemPrice}
          onChange={(e) => setNewItemPrice(e.target.value)}
          className="w-full border rounded px-3 py-2"
        />
        <button
          onClick={handleCreateItem}
          className="w-full py-2 bg-green-600 text-white rounded"
        >
          Add Item
        </button>
      </div>

      <button
        onClick={handleSubmit}
        className="w-full py-2 bg-purple-600 text-white rounded"
      >
        Confirm Assignments
      </button>
    </div>
  );
}
