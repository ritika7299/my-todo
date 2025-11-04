import { useEffect, useState, useRef } from "react";

/* ==========================
   Todo Item Component
========================== */
function TodoItem({
  todo,
  index,
  onToggle,
  onDelete,
  onStartEdit,
  onSaveEdit,
}) {
  const [editText, setEditText] = useState(todo.text);
  const inputRef = useRef(null);

  useEffect(() => {
    if (todo.editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [todo.editing]);

  if (todo.editing) {
    return (
      <li className="todo-item editing">
        <input
          ref={inputRef}
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onSaveEdit(index, editText.trim());
            } else if (e.key === "Escape") {
              onSaveEdit(index, null);
            }
          }}
          aria-label="Edit todo"
        />
        <button
          onClick={() => onSaveEdit(index, editText.trim())}
          className="btn save"
        >
          Save
        </button>
        <button
          onClick={() => onSaveEdit(index, null)}
          className="btn cancel"
        >
          Cancel
        </button>
      </li>
    );
  }

  return (
    <li className={`todo-item ${todo.completed ? "done" : ""}`}>
      <div className="left">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(index)}
        />
        <span className="text">{todo.text}</span>
        <span className={`priority ${todo.priority}`}>
          {todo.priority.toUpperCase()}
        </span>
      </div>

      <div className="right">
        {todo.due && <span className="due-date">📅 {todo.due}</span>}
        <button onClick={() => onStartEdit(index)} className="btn small edit">
          ✏️
        </button>
        <button onClick={() => onDelete(index)} className="btn small danger">
          🗑️
        </button>
      </div>
    </li>
  );
}

/* ==========================
   Main Todo Component
========================== */
export default function Content() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const inputRef = useRef();

  // Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("todos_v2");
    if (raw) setTodos(JSON.parse(raw));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("todos_v2", JSON.stringify(todos));
  }, [todos]);

  function addTodo() {
    const text = input.trim();
    if (!text) return;
    const newTodo = {
      id: Date.now(),
      text,
      completed: false,
      editing: false,
      priority,
      due: dueDate,
    };
    setTodos((prev) => [newTodo, ...prev]);
    setInput("");
    setPriority("medium");
    setDueDate("");
    inputRef.current?.focus();
  }

  function toggleTodo(index) {
    setTodos((prev) =>
      prev.map((t, i) =>
        i === index ? { ...t, completed: !t.completed } : t
      )
    );
  }

  function deleteTodo(index) {
    setTodos((prev) => prev.filter((_, i) => i !== index));
  }

  function startEdit(index) {
    setTodos((prev) =>
      prev.map((t, i) => (i === index ? { ...t, editing: true } : t))
    );
  }

  function saveEdit(index, newText) {
    setTodos((prev) =>
      prev.map((t, i) =>
        i === index
          ? { ...t, text: newText || t.text, editing: false }
          : t
      )
    );
  }

  function clearAll() {
    if (!todos.length) return;
    if (confirm("Clear all todos?")) setTodos([]);
  }

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    if (filter === "high") return t.priority === "high";
    return true;
  });

  // Sort by due date (soonest first)
  filteredTodos.sort((a, b) => {
    if (!a.due) return 1;
    if (!b.due) return -1;
    return new Date(a.due) - new Date(b.due);
  });

  const remaining = todos.filter((t) => !t.completed).length;
  const progress =
    todos.length === 0 ? 0 : Math.round(((todos.length - remaining) / todos.length) * 100);

  return (
    <section className="todo-app">
      <div className="todo-header">
        <h2>Task Manager</h2>
        <p className="muted">{remaining} left • {todos.length} total</p>
      </div>

      {/* Progress bar */}
      <div className="progress-bar">
        <progress value={progress} max="100"></progress>
        <span>{progress}% done</span>
      </div>

      {/* Input Section */}
      <div className="todo-input">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
          placeholder="Add your next task..."
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <button onClick={addTodo} className="btn primary">Add</button>
      </div>

      {/* Filters */}
      <div className="filters">
        {["all", "active", "completed", "high"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`btn small ${filter === f ? "active" : ""}`}
          >
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      {/* Todo List */}
      <ul className="todo-list">
        {filteredTodos.length === 0 ? (
          <li className="empty">No tasks — add one above.</li>
        ) : (
          filteredTodos.map((todo, i) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              index={i}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
              onStartEdit={startEdit}
              onSaveEdit={saveEdit}
            />
          ))
        )}
      </ul>
      <div className="todo-footer">
        <button onClick={clearAll} className="btn danger">Clear All</button>
      </div>
    </section>
  );
}

