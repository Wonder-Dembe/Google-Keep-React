
Google Keep Clone
Project Overview

This project is a Google Keep-inspired notes application developed as part of my Zaio development assignment.

The application allows users to create, edit, organise, search and manage notes through a clean and responsive user interface. It also includes additional features such as colour-coded notes, pinning, reminders and dark mode.

The project uses browser local storage to save notes and user preferences, allowing information to remain available after refreshing the page.

Features
Core Features
Create new notes.
Edit existing notes.
Delete notes.
View notes in a responsive layout.
Search notes by title or content.
Save notes using browser local storage.
Custom Features
Colour-coded notes: Assign different colours to notes.
Pin notes: Keep important notes at the top of the notes section.
Search functionality: Quickly find notes using keywords.
Additional Features
Dark Mode: Switch between light and dark themes.
Reminders: Assign a date and time to notes and view them in a dedicated Reminders section.
Archive: Move notes out of the main notes section without deleting them.
Trash: Move deleted notes to the trash, where they can be restored or permanently deleted.
Technologies Used
HTML5 – Application structure.
CSS3 – Styling, layout and responsive design.
JavaScript – Application functionality and user interactions.
Local Storage – Saving notes and theme preferences.
Google Material Symbols – Interface icons.
How to Run the Project
Download or clone the project repository.
Open the project folder in Visual Studio Code.
Open index.html in your browser.

Alternatively, use the Live Server extension in Visual Studio Code to run the application.

Data Storage

The application uses the browser's local storage to save notes under the key keepNotes and the selected theme under keepTheme.

No backend database is required.

Project Limitations

The reminder feature stores reminder dates and times and displays them in the application. It does not currently send automatic browser notifications when a reminder becomes due.

Author

Developed as part of the Zaio development assignment.