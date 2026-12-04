const defaultNotes = [
    {
        id: "1",
        title: "ZAIO PROJECTS",
        content: "☐ Projects",
        color: "#ffffff",
        pinned: false,
        archived: false,
        trashed: false,
        createdAt: "2026-03-01T10:00:00",
        updatedAt: "2026-03-01T10:00:00"
    },
    {
        id: "2",
        title: "WIP",
        content: "☐ Working in progress",
        color: "#ffffff",
        pinned: false,
        archived: false,
        trashed: false,
        createdAt: "2026-03-01T10:00:00",
        updatedAt: "2026-03-01T10:00:00"
    },
    {
        id: "3",
        title: "To do",
        content: "Weekly to do list",
        color: "#ffffff",
        pinned: false,
        archived: false,
        trashed: false,
        createdAt: "2026-03-01T10:00:00",
        updatedAt: "2026-03-01T10:00:00"
    },
    {
        id: "4",
        title: "Zaio Bootcamp\nMarch 2026",
        content: "",
        color: "#ffffff",
        pinned: false,
        archived: false,
        trashed: false,
        createdAt: "2026-03-01T10:00:00",
        updatedAt: "2026-03-01T10:00:00"
    }
];


/* =========================================
   2. APPLICATION STATE
========================================= */

let notes;

try {
    const savedNotes = JSON.parse(
        localStorage.getItem("keepNotes")
    );

    notes = Array.isArray(savedNotes)
        ? savedNotes
        : defaultNotes;

} catch (error) {
    notes = defaultNotes;
}

if (!localStorage.getItem("keepNotes")) {
    localStorage.setItem(
        "keepNotes",
        JSON.stringify(notes)
    );
}

let currentView = "notes";
let editingNoteId = null;


/* =========================================
   3. HTML ELEMENTS
========================================= */

const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const noteColor = document.getElementById("noteColor");

const notesContainer = document.getElementById("notesContainer");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");

const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");
const sectionTitle = document.getElementById("sectionTitle");
const noteCount = document.getElementById("noteCount");

const editModal = document.getElementById("editModal");
const editNoteForm = document.getElementById("editNoteForm");
const editNoteId = document.getElementById("editNoteId");
const editNoteTitle = document.getElementById("editNoteTitle");
const editNoteContent = document.getElementById("editNoteContent");
const editNoteColor = document.getElementById("editNoteColor");

const closeModalButton = document.getElementById("closeModalButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const modalOverlay = document.getElementById("modalOverlay");

const notification = document.getElementById("notification");
const notificationMessage = document.getElementById("notificationMessage");

const refreshButton = document.getElementById("refreshButton");
const settingsButton = document.getElementById("settingsButton");

const collapsedComposer = document.getElementById("collapsedComposer");
const expandedComposer = document.getElementById("expandedComposer");
const closeComposer = document.getElementById("closeComposer");

// Reminder elements
const reminderButton = document.getElementById("reminderButton");
const reminderPicker = document.getElementById("reminderPicker");
const noteReminderInput = document.getElementById("noteReminder");
const removeReminderButton = document.getElementById("removeReminderButton");


/* =========================================
   4. SAVE NOTES
========================================= */

function saveNotes() {
    localStorage.setItem(
        "keepNotes",
        JSON.stringify(notes)
    );
}


/* =========================================
   5. GENERATE UNIQUE ID
========================================= */

function generateId() {
    return Date.now().toString() +
        Math.random().toString(16).slice(2);
}


/* =========================================
   6. FORMAT DATES
========================================= */

function formatDate(date) {
    return new Intl.DateTimeFormat("en-ZA", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(new Date(date));
}

function formatReminderDate(date) {
    if (!date) return "";

    const reminderDate = new Date(date);

    if (isNaN(reminderDate.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat("en-ZA", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(reminderDate);
}


/* =========================================
   7. ADD NEW NOTE
========================================= */

noteForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    const color = noteColor.value;

    const reminderAt = noteReminderInput
        ? noteReminderInput.value || null
        : null;

    if (!content) {
        showNotification("Please enter some note content.");
        noteContent.focus();
        return;
    }

    if (reminderAt && isNaN(new Date(reminderAt).getTime())) {
        showNotification("Please select a valid reminder date.");
        return;
    }

    const newNote = {
        id: generateId(),
        title: title || "Untitled Note",
        content: content,
        color: color,
        reminderAt: reminderAt,
        pinned: false,
        archived: false,
        trashed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    notes.unshift(newNote);

    saveNotes();

    noteForm.reset();
    noteColor.value = "#ffffff";

    if (reminderPicker) {
        reminderPicker.hidden = true;
    }

    expandedComposer.classList.remove("show");
    collapsedComposer.style.display = "flex";

    renderNotes();

    showNotification(
        reminderAt
            ? "Note and reminder saved successfully!"
            : "Note added successfully!"
    );

});


/* =========================================
   8. DISPLAY NOTES
========================================= */

function renderNotes() {

    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    let filteredNotes = getNotesForCurrentView();

    if (searchTerm) {
        filteredNotes = filteredNotes.filter(function(note) {
            return (
                note.title.toLowerCase().includes(searchTerm) ||
                note.content.toLowerCase().includes(searchTerm)
            );
        });
    }

    notesContainer.innerHTML = "";

    updatePageInformation();
    updateNoteCount(filteredNotes.length);

    if (filteredNotes.length === 0) {
        displayEmptyState(searchTerm);
        return;
    }

    emptyState.style.display = "none";

    filteredNotes.sort(function(a, b) {

        if (a.pinned === b.pinned) {
            return new Date(b.updatedAt) -
                new Date(a.updatedAt);
        }

        return a.pinned ? -1 : 1;
    });

    filteredNotes.forEach(function(note) {
        const noteCard = createNoteCard(note);
        notesContainer.appendChild(noteCard);
    });

}


/* =========================================
   9. GET NOTES FOR CURRENT VIEW
========================================= */

function getNotesForCurrentView() {

    switch (currentView) {

        case "pinned":
            return notes.filter(note =>
                note.pinned &&
                !note.archived &&
                !note.trashed
            );

        case "reminders":
            return notes.filter(note =>
                note.reminderAt &&
                !note.archived &&
                !note.trashed
            );

        case "archive":
            return notes.filter(note =>
                note.archived &&
                !note.trashed
            );

        case "trash":
            return notes.filter(note =>
                note.trashed
            );

        default:
            return notes.filter(note =>
                !note.archived &&
                !note.trashed
            );
    }

}


/* =========================================
   10. CREATE NOTE CARD
========================================= */

function createNoteCard(note) {

    const card = document.createElement("article");

    card.className = "note-card";
    card.dataset.id = note.id;
    card.style.backgroundColor = note.color || "#ffffff";

    const cardHeader = document.createElement("div");
    cardHeader.className = "note-card-header";

    const title = document.createElement("h3");
    title.className = "note-title";
    title.textContent = note.title;

    const pinIndicator = document.createElement("span");
    pinIndicator.className = "pin-indicator";
    pinIndicator.textContent = note.pinned ? "📌" : "";

    cardHeader.appendChild(title);
    cardHeader.appendChild(pinIndicator);

    const content = document.createElement("p");
    content.className = "note-content";
    content.textContent = note.content;

    // REMINDER INDICATOR

    if (note.reminderAt) {

        const reminderLabel = document.createElement("div");
        reminderLabel.className = "note-reminder";

        const reminderIcon = document.createElement("span");
        reminderIcon.className = "material-symbols-outlined";
        reminderIcon.textContent = "notifications";

        const reminderText = document.createElement("span");
        reminderText.textContent =
            "Reminder: " + formatReminderDate(note.reminderAt);

        reminderLabel.appendChild(reminderIcon);
        reminderLabel.appendChild(reminderText);

        card.appendChild(cardHeader);
        card.appendChild(content);
        card.appendChild(reminderLabel);

    } else {
        card.appendChild(cardHeader);
        card.appendChild(content);
    }

    const footer = document.createElement("div");
    footer.className = "note-footer";

    const date = document.createElement("span");
    date.className = "note-date";
    date.textContent = formatDate(
        note.updatedAt || note.createdAt
    );

    const actions = document.createElement("div");
    actions.className = "note-actions";


    // EDIT BUTTON

    if (!note.trashed) {

        const editButton = createActionButton(
            "edit", "Edit note", "edit"
        );

        editButton.addEventListener("click", function() {
            openEditModal(note.id);
        });

        actions.appendChild(editButton);
    }


    // PIN BUTTON

    if (!note.archived && !note.trashed) {

        const pinButton = createActionButton(
            "push_pin",
            note.pinned ? "Unpin note" : "Pin note",
            "pin"
        );

        pinButton.addEventListener("click", function() {
            togglePin(note.id);
        });

        actions.appendChild(pinButton);
    }


    // ARCHIVE BUTTON

    if (!note.trashed) {

        const archiveButton = createActionButton(
            "archive", "Archive note", "archive"
        );

        archiveButton.addEventListener("click", function() {
            toggleArchive(note.id);
        });

        actions.appendChild(archiveButton);
    }


    // DELETE BUTTON

    if (!note.trashed) {

        const deleteButton = createActionButton(
            "delete", "Move to trash", "delete"
        );

        deleteButton.addEventListener("click", function() {
            moveToTrash(note.id);
        });

        actions.appendChild(deleteButton);
    }


    // RESTORE AND PERMANENT DELETE

    if (note.trashed) {

        const restoreButton = createActionButton(
            "restore", "Restore note", "restore"
        );

        restoreButton.addEventListener("click", function() {
            restoreNote(note.id);
        });

        actions.appendChild(restoreButton);

        const permanentDeleteButton = createActionButton(
            "delete_forever",
            "Delete permanently",
            "delete"
        );

        permanentDeleteButton.addEventListener("click", function() {
            permanentlyDeleteNote(note.id);
        });

        actions.appendChild(permanentDeleteButton);
    }


    footer.appendChild(date);
    footer.appendChild(actions);

    card.appendChild(footer);

    return card;

}


/* =========================================
   11. CREATE ACTION BUTTON
========================================= */

function createActionButton(icon, tooltip, className) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = `note-action ${className}`;
    button.title = tooltip;
    button.setAttribute("aria-label", tooltip);

    const iconElement = document.createElement("span");

    iconElement.className = "material-symbols-outlined";
    iconElement.textContent = icon;

    button.appendChild(iconElement);

    return button;

}


/* =========================================
   12. PIN / UNPIN NOTES
========================================= */

function togglePin(id) {

    const note = notes.find(note => note.id === id);

    if (!note) return;

    note.pinned = !note.pinned;
    note.updatedAt = new Date().toISOString();

    saveNotes();
    renderNotes();

    showNotification(
        note.pinned ? "Note pinned." : "Note unpinned."
    );

}


/* =========================================
   13. ARCHIVE NOTES
========================================= */

function toggleArchive(id) {

    const note = notes.find(note => note.id === id);

    if (!note) return;

    note.archived = !note.archived;

    if (note.archived) {
        note.pinned = false;
    }

    note.updatedAt = new Date().toISOString();

    saveNotes();
    renderNotes();

    showNotification(
        note.archived
            ? "Note archived."
            : "Note restored to notes."
    );

}


/* =========================================
   14. MOVE TO TRASH
========================================= */

function moveToTrash(id) {

    const note = notes.find(note => note.id === id);

    if (!note) return;

    note.trashed = true;
    note.archived = false;
    note.pinned = false;
    note.updatedAt = new Date().toISOString();

    saveNotes();
    renderNotes();

    showNotification("Note moved to trash.");

}


/* =========================================
   15. RESTORE NOTE
========================================= */

function restoreNote(id) {

    const note = notes.find(note => note.id === id);

    if (!note) return;

    note.trashed = false;
    note.updatedAt = new Date().toISOString();

    saveNotes();
    renderNotes();

    showNotification("Note restored.");

}


/* =========================================
   16. PERMANENT DELETE
========================================= */

function permanentlyDeleteNote(id) {

    const confirmed = window.confirm(
        "Are you sure you want to permanently delete this note?"
    );

    if (!confirmed) return;

    notes = notes.filter(note => note.id !== id);

    saveNotes();
    renderNotes();

    showNotification("Note permanently deleted.");

}


/* =========================================
   17. EDIT NOTE
========================================= */

// Create reminder controls for the edit form.
// This avoids requiring another HTML change.

let editReminderInput = null;

if (editNoteForm) {

    const editReminderGroup = document.createElement("div");
    editReminderGroup.className = "edit-reminder-controls";

    const editReminderLabel = document.createElement("label");
    editReminderLabel.textContent = "Reminder date and time:";
    editReminderLabel.htmlFor = "editNoteReminder";

    editReminderInput = document.createElement("input");
    editReminderInput.type = "datetime-local";
    editReminderInput.id = "editNoteReminder";
    editReminderInput.name = "editNoteReminder";

    const removeEditReminderButton = document.createElement("button");
    removeEditReminderButton.type = "button";
    removeEditReminderButton.textContent = "Remove reminder";
    removeEditReminderButton.className = "composer-tool";

    removeEditReminderButton.addEventListener("click", function() {
        editReminderInput.value = "";
        showNotification("Reminder removed from the edit form.");
    });

    editReminderGroup.appendChild(editReminderLabel);
    editReminderGroup.appendChild(editReminderInput);
    editReminderGroup.appendChild(removeEditReminderButton);

    editNoteForm.appendChild(editReminderGroup);
}


function openEditModal(id) {

    const note = notes.find(note => note.id === id);

    if (!note) return;

    editingNoteId = id;

    editNoteId.value = note.id;
    editNoteTitle.value = note.title;
    editNoteContent.value = note.content;
    editNoteColor.value = note.color || "#ffffff";

    if (editReminderInput) {
        editReminderInput.value = note.reminderAt || "";
    }

    editModal.classList.add("show");
    editModal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    editNoteTitle.focus();

}


function closeEditModal() {

    editModal.classList.remove("show");
    editModal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    editingNoteId = null;

}


editNoteForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const note = notes.find(
        note => note.id === editingNoteId
    );

    if (!note) return;

    const title = editNoteTitle.value.trim();
    const content = editNoteContent.value.trim();

    if (!content) {
        showNotification("Note content cannot be empty.");
        editNoteContent.focus();
        return;
    }

    const reminderAt = editReminderInput
        ? editReminderInput.value || null
        : null;

    if (reminderAt && isNaN(new Date(reminderAt).getTime())) {
        showNotification("Please select a valid reminder date.");
        return;
    }

    note.title = title || "Untitled Note";
    note.content = content;
    note.color = editNoteColor.value;
    note.reminderAt = reminderAt;
    note.updatedAt = new Date().toISOString();

    saveNotes();

    closeEditModal();
    renderNotes();

    showNotification("Note updated successfully!");

});


closeModalButton.addEventListener("click", closeEditModal);
cancelEditButton.addEventListener("click", closeEditModal);
modalOverlay.addEventListener("click", closeEditModal);


document.addEventListener("keydown", function(event) {

    if (
        event.key === "Escape" &&
        editModal.classList.contains("show")
    ) {
        closeEditModal();
    }

});


/* =========================================
   18. SEARCH NOTES
========================================= */

searchInput.addEventListener("input", function() {
    renderNotes();
});


/* =========================================
   19. SIDEBAR NAVIGATION
========================================= */

const navigationItems = document.querySelectorAll(".nav-item");

navigationItems.forEach(function(item) {

    item.addEventListener("click", function() {

        navigationItems.forEach(function(navItem) {
            navItem.classList.remove("active");
        });

        item.classList.add("active");

        currentView = item.dataset.view;

        searchInput.value = "";

        renderNotes();

    });

});


/* =========================================
   20. UPDATE PAGE INFORMATION
========================================= */

function updatePageInformation() {

    switch (currentView) {

        case "pinned":
            pageTitle.textContent = "Pinned Notes";

            if (pageDescription) {
                pageDescription.textContent = "Your most important notes.";
            }

            sectionTitle.textContent = "Pinned Notes";
            break;

        case "reminders":
            pageTitle.textContent = "Reminders";

            if (pageDescription) {
                pageDescription.textContent = "Your notes with scheduled reminders.";
            }

            sectionTitle.textContent = "Your Reminders";
            break;

        case "archive":
            pageTitle.textContent = "Archive";

            if (pageDescription) {
                pageDescription.textContent = "Your archived notes.";
            }

            sectionTitle.textContent = "Archived Notes";
            break;

        case "trash":
            pageTitle.textContent = "Trash";

            if (pageDescription) {
                pageDescription.textContent = "Your deleted notes.";
            }

            sectionTitle.textContent = "Trash";
            break;

        default:
            pageTitle.textContent = "Notes";

            if (pageDescription) {
                pageDescription.textContent = "Create and organise your notes.";
            }

            sectionTitle.textContent = "Your Notes";
    }

}


/* =========================================
   21. UPDATE NOTE COUNT
========================================= */

function updateNoteCount(count) {

    noteCount.textContent =
        `${count} ${count === 1 ? "note" : "notes"}`;

}


/* =========================================
   22. EMPTY STATE
========================================= */

function displayEmptyState(searchTerm = "") {

    emptyState.style.display = "flex";

    if (searchTerm) {

        emptyState.innerHTML = `
            <span class="material-symbols-outlined">search</span>
            <h3>No notes found</h3>
            <p>No notes match "${escapeHTML(searchTerm)}".</p>
        `;

    } else if (currentView === "reminders") {

        emptyState.innerHTML = `
            <span class="material-symbols-outlined">notifications</span>
            <h3>No reminders yet</h3>
            <p>Set a reminder on a note to see it here.</p>
        `;

    } else {

        emptyState.innerHTML = `
            <span class="material-symbols-outlined">lightbulb</span>
            <h3>Notes you add appear here</h3>
            <p>Create a note to get started.</p>
        `;

    }

    notesContainer.appendChild(emptyState);

}


/* =========================================
   23. NOTIFICATIONS
========================================= */

let notificationTimeout;

function showNotification(message) {

    notificationMessage.textContent = message;

    notification.classList.add("show");

    clearTimeout(notificationTimeout);

    notificationTimeout = setTimeout(function() {
        notification.classList.remove("show");
    }, 2500);

}


/* =========================================
   24. ESCAPE HTML
========================================= */

function escapeHTML(text) {

    const element = document.createElement("div");

    element.textContent = text;

    return element.innerHTML;

}


/* =========================================
   25. REFRESH BUTTON
========================================= */

refreshButton.addEventListener("click", function() {

    renderNotes();

    showNotification("Notes refreshed.");

});


/* =========================================
   26. SETTINGS BUTTON
========================================= */

settingsButton.addEventListener("click", function() {

    showNotification("Settings are not available yet.");

});


/* =========================================
   27. NOTE COMPOSER
========================================= */

collapsedComposer.addEventListener("click", function() {

    collapsedComposer.style.display = "none";

    expandedComposer.classList.add("show");

    noteContent.focus();

});


closeComposer.addEventListener("click", function() {

    noteForm.reset();

    noteColor.value = "#ffffff";

    if (reminderPicker) {
        reminderPicker.hidden = true;
    }

    expandedComposer.classList.remove("show");

    collapsedComposer.style.display = "flex";

});


/* =========================================
   28. REMINDER FUNCTIONALITY
========================================= */

// Open and close the reminder date picker.

if (reminderButton && reminderPicker) {

    reminderButton.addEventListener("click", function() {

        reminderPicker.hidden = !reminderPicker.hidden;

        if (!reminderPicker.hidden && noteReminderInput) {
            noteReminderInput.focus();
        }

    });

}


// Remove a reminder before saving a new note.

if (removeReminderButton && noteReminderInput) {

    removeReminderButton.addEventListener("click", function() {

        noteReminderInput.value = "";

        reminderPicker.hidden = true;

        showNotification("Reminder removed.");

    });

}


/* =========================================
   29. DARK MODE FUNCTIONALITY
========================================= */

const themeToggleButton = document.getElementById("themeToggleButton");
const themeToggleIcon = document.getElementById("themeToggleIcon");


function applySavedTheme() {

    const savedTheme = localStorage.getItem("keepTheme");

    const darkMode = savedTheme === "dark";

    document.body.classList.toggle("dark-mode", darkMode);

    if (themeToggleIcon) {
        themeToggleIcon.textContent = darkMode
            ? "light_mode"
            : "dark_mode";
    }

    if (themeToggleButton) {
        themeToggleButton.title = darkMode
            ? "Switch to light mode"
            : "Switch to dark mode";
    }

}


if (themeToggleButton) {

    themeToggleButton.addEventListener("click", function() {

        const isDarkMode = document.body.classList.toggle("dark-mode");

        localStorage.setItem(
            "keepTheme",
            isDarkMode ? "dark" : "light"
        );

        if (themeToggleIcon) {
            themeToggleIcon.textContent = isDarkMode
                ? "light_mode"
                : "dark_mode";
        }

        themeToggleButton.title = isDarkMode
            ? "Switch to light mode"
            : "Switch to dark mode";

    });

}

applySavedTheme();


/* =========================================
   30. INITIALISE APPLICATION
========================================= */

renderNotes();