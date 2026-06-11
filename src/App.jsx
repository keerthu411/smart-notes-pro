import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem("smartNotes");
    return savedNotes ? JSON.parse(savedNotes) : [];
  });

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [darkMode, setDarkMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem("smartNotes", JSON.stringify(notes));
  }, [notes]);

  const generateSmartData = (text) => {
    const words = text.split(" ").filter(Boolean);

    const summary =
      words.length > 12 ? words.slice(0, 12).join(" ") + "..." : text;

    const tags = [];
    const lowerText = text.toLowerCase();

    if (lowerText.includes("study") || lowerText.includes("exam")) {
      tags.push("Study");
    }
    if (lowerText.includes("project") || lowerText.includes("code")) {
      tags.push("Project");
    }
    if (lowerText.includes("meeting") || lowerText.includes("work")) {
      tags.push("Work");
    }
    if (lowerText.includes("idea") || lowerText.includes("plan")) {
      tags.push("Ideas");
    }

    if (tags.length === 0) {
      tags.push("General");
    }

    let mood = "Neutral";

    if (
      lowerText.includes("happy") ||
      lowerText.includes("good") ||
      lowerText.includes("excited")
    ) {
      mood = "Positive";
    } else if (
      lowerText.includes("sad") ||
      lowerText.includes("stress") ||
      lowerText.includes("worried")
    ) {
      mood = "Concerned";
    } else if (
      lowerText.includes("urgent") ||
      lowerText.includes("important")
    ) {
      mood = "Focused";
    }

    return { summary, tags, mood };
  };

  const handleAddOrUpdateNote = () => {
    if (title.trim() === "" || content.trim() === "") {
      alert("Please enter both title and note content.");
      return;
    }

    const smartData = generateSmartData(content);

    if (editingId) {
      const updatedNotes = notes.map((note) =>
        note.id === editingId
          ? {
              ...note,
              title,
              content,
              summary: smartData.summary,
              tags: smartData.tags,
              mood: smartData.mood,
            }
          : note
      );

      setNotes(updatedNotes);
      setEditingId(null);
    } else {
      const newNote = {
        id: Date.now(),
        title,
        content,
        summary: smartData.summary,
        tags: smartData.tags,
        mood: smartData.mood,
        pinned: false,
        createdAt: new Date().toISOString(),
      };

      setNotes([newNote, ...notes]);
    }

    setTitle("");
    setContent("");
  };

  const handleEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingId(note.id);
  };

  const handleDelete = (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this note?");
    if (confirmDelete) {
      setNotes(notes.filter((note) => note.id !== id));
    }
  };

  const handlePin = (id) => {
    const updatedNotes = notes.map((note) =>
      note.id === id ? { ...note, pinned: !note.pinned } : note
    );
    setNotes(updatedNotes);
  };

  const highlightText = (text, keyword) => {
    if (!keyword.trim()) return text;

    const regex = new RegExp(`(${keyword})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, index) =>
      part.toLowerCase() === keyword.toLowerCase() ? (
        <mark key={index}>{part}</mark>
      ) : (
        part
      )
    );
  };

  const filteredNotes = notes
    .filter(
      (note) =>
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase()) ||
        note.tags.join(" ").toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (a.pinned !== b.pinned) {
        return b.pinned - a.pinned;
      }

      if (sortOrder === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
    });

  const downloadNotes = (type) => {
    let fileContent;
    let fileName;
    let fileType;

    if (type === "json") {
      fileContent = JSON.stringify(notes, null, 2);
      fileName = "smart-notes.json";
      fileType = "application/json";
    } else {
      fileContent = notes
        .map(
          (note) =>
            `Title: ${note.title}\nContent: ${note.content}\nSummary: ${note.summary}\nTags: ${note.tags.join(", ")}\nMood: ${note.mood}\n\n`
        )
        .join("----------------------\n");

      fileName = "smart-notes.txt";
      fileType = "text/plain";
    }

    const blob = new Blob([fileContent], { type: fileType });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <header className="header">
        <div>
          <h1>Smart Notes Pro</h1>
          <p>Add, search, pin, and organize your smart notes.</p>
        </div>

        <button className="theme-btn" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️ Light" : "🌙 Dark"}
        </button>
      </header>

      <section className="note-form">
        <input
          type="text"
          placeholder="Enter note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Write your note here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        ></textarea>

        <button onClick={handleAddOrUpdateNote}>
          {editingId ? "Update Note" : "Add Note"}
        </button>
      </section>

      <section className="controls">
        <input
          type="text"
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <button onClick={() => downloadNotes("txt")}>Download TXT</button>
        <button onClick={() => downloadNotes("json")}>Download JSON</button>
      </section>

      <section className="notes-grid">
        {filteredNotes.length === 0 ? (
          <p className="empty-message">No notes found.</p>
        ) : (
          filteredNotes.map((note) => (
            <div className={note.pinned ? "note-card pinned" : "note-card"} key={note.id}>
              <div className="note-top">
                <h2>{highlightText(note.title, search)}</h2>
                <button className="pin-btn" onClick={() => handlePin(note.id)}>
                  {note.pinned ? "📌" : "📍"}
                </button>
              </div>

              <p className="note-content">{highlightText(note.content, search)}</p>

              <div className="smart-box">
                <p>
                  <strong>Summary:</strong> {highlightText(note.summary, search)}
                </p>

                <p>
                  <strong>Tags:</strong>{" "}
                  {note.tags.map((tag, index) => (
                    <span className="tag" key={index}>
                      {highlightText(tag, search)}
                    </span>
                  ))}
                </p>

                <p>
                  <strong>Mood:</strong> {note.mood}
                </p>
              </div>

              <p className="date">
                Created: {new Date(note.createdAt).toLocaleString()}
              </p>

              <div className="card-actions">
                <button onClick={() => handleEdit(note)}>Edit</button>
                <button className="delete-btn" onClick={() => handleDelete(note.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default App;