import { Plus, Sparkles, Check, Pencil, Trash2, X, Save } from "lucide-react";
import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";

type Todo = {
  _id: string;
  content: string;
  isCompleted: boolean;
  createdAt: string;
};

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

export default function TodoUI() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState<string>("");
  const [isEditing, setEditing] = useState<boolean>(false);
  const [editID, setEditID] = useState<string>("");
  const [editText, setEditText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    void getAllTodos();
  }, []);

  const resetEditState = () => {
    setEditID("");
    setEditText("");
    setEditing(false);
  };

  const getAllTodos = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/todos`);

      if (!response.ok) {
        throw new Error("Failed to load todos.");
      }

      const result: Todo[] = await response.json();
      setTodos(result);
    } catch (fetchError) {
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Failed to load todos.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const createTodo = async () => {
    const content = input.trim();

    if (!content) return;

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/create-todos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          isCompleted: false,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create todo.");
      }

      const result: { insertedId?: string } = await response.json();

      if (result.insertedId) {
        setInput("");
        await getAllTodos();
      }
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Failed to create todo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  async function handleCompletedTodo({
    id,
    isCompleted,
  }: {
    id: string;
    isCompleted: boolean;
  }): Promise<void> {
    const updatedStatus = !isCompleted;

    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isCompleted: updatedStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update todo status.");
      }

      const result: {
        modifiedCount?: number;
        matchedCount?: number;
      } = await response.json();

      if (result.modifiedCount || result.matchedCount) {
        setTodos((currentTodos) =>
          currentTodos.map((todo) =>
            todo._id === id ? { ...todo, isCompleted: updatedStatus } : todo,
          ),
        );
      }
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update todo status.",
      );
    }
  }

  const updateTodo = async () => {
    const content = editText.trim();

    if (!editID || !content) return;

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/todos/${editID}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        throw new Error("Failed to update todo.");
      }

      const result: {
        modifiedCount?: number;
        matchedCount?: number;
      } = await response.json();

      if (result.modifiedCount || result.matchedCount) {
        setTodos((currentTodos) =>
          currentTodos.map((todo) =>
            todo._id === editID ? { ...todo, content } : todo,
          ),
        );
        resetEditState();
      }
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update todo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteTodo = async (id: string) => {
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete todo.");
      }

      const result: { deletedCount?: number } = await response.json();

      if (result.deletedCount) {
        setTodos((currentTodos) =>
          currentTodos.filter((todo) => todo._id !== id),
        );

        if (editID === id) {
          resetEditState();
        }
      }
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete todo.",
      );
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      void createTodo();
    }
  };

  const handleEditKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      void updateTodo();
    }

    if (event.key === "Escape") {
      resetEditState();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-4 relative overflow-hidden">
      <div className="absolute top-10 left-10 w-72 h-72 bg-pink-400 rounded-full blur-3xl opacity-30" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-400 rounded-full blur-3xl opacity-30" />

      <div className="w-full max-w-xl backdrop-blur-2xl bg-white/40 border border-white/50 rounded-3xl shadow-2xl p-8 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-white/60 p-3 rounded-2xl shadow-sm mb-4">
            <Sparkles className="text-purple-600" size={28} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
          <p className="text-gray-600 text-sm mt-1">Focus on what matters</p>
        </div>

        {/* Input */}
        <div className="flex gap-3 mb-8">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
            className="flex-1 px-5 py-3.5 rounded-2xl border border-white/60 bg-white/60 
            focus:outline-none focus:ring-2 focus:ring-purple-400"
            placeholder="Add a new task..."
          />

          <button
            onClick={() => void createTodo()}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white"
          >
            <Plus size={20} />
            <span>{isSubmitting && !isEditing ? "Adding..." : "Add"}</span>
          </button>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-white/80 to-transparent mb-6" />

        {error ? (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        ) : null}

        <div className="space-y-3 max-h-96 min-h-56 overflow-y-scroll scrollbar-hide">
          {isLoading ? (
            <div className="flex min-h-56 items-center justify-center rounded-2xl bg-white/40 text-gray-700">
              Loading tasks...
            </div>
          ) : todos.length === 0 ? (
            <div className="flex min-h-56 items-center justify-center rounded-2xl bg-white/40 px-6 text-center text-gray-700">
              No tasks yet. Add one to get started.
            </div>
          ) : (
            todos.map((todo: Todo) => (
              <div
                key={todo._id}
                className={`group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 
              ${
                todo.isCompleted
                  ? "bg-white/30 border border-white/20"
                  : "bg-white/60 border border-white/60 shadow-sm hover:shadow-md"
              }`}
              >
                {/* Left */}
                <div className="flex items-center gap-4 flex-1 overflow-hidden">
                  {isEditing && todo._id === editID ? (
                    <>
                      <div className="h-full w-full flex items-center gap-x-4">
                        <input
                          className="w-full border-none outline-none"
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={handleEditKeyDown}
                        />
                        <button
                          onClick={() => void updateTodo()}
                          disabled={isSubmitting}
                          className="p-2 rounded-xl hover:bg-green-100 text-green-600"
                        >
                          <Save size={18} />
                        </button>
                        <button
                          onClick={resetEditState}
                          className="p-2 rounded-xl hover:bg-red-100 text-red-500"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() =>
                          handleCompletedTodo({
                            id: todo._id,
                            isCompleted: todo.isCompleted,
                          })
                        }
                        className={`w-6 h-6 rounded-full border-2 flex items-center cursor-pointer justify-center
                  ${
                    todo.isCompleted
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-gray-300"
                  }`}
                      >
                        <Check size={14} />
                      </button>

                      <span
                        className={`truncate font-medium ${
                          todo.isCompleted ? "line-through text-gray-500" : ""
                        }`}
                      >
                        {todo.content}
                      </span>
                    </>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  {!isEditing && (
                    <>
                      <button
                        onClick={() => {
                          setEditing(true);
                          setEditID(todo._id);
                          setEditText(todo.content);
                        }}
                        className="p-2 rounded-xl hover:bg-blue-100 text-blue-500"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => void deleteTodo(todo._id)}
                        className="p-2 rounded-xl hover:bg-red-100 text-red-500 cursor-pointer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
