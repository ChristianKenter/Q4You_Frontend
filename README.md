# Q4You – Frontend

Q4You is a website where users can generate quiz videos by entering a topic. The backend generates the questions, answers and audio and combines them into a video.

Users can watch and download generated videos or create an account to save them in their own library.

## Links

- Website: https://q4you.christiankenter.com

## Setup

### Requirements

- Node.js 24
- npm
- Q4You backend running on port 7070

### Run locally

    git clone https://github.com/ChristianKenter/Q4You_Frontend.git
    cd Q4You_Frontend
    npm install
    npm run dev

The frontend runs on http://localhost:5173.

### Environment

The API URL can be configured through `VITE_API_URL`.

By default, the frontend uses relative URLs. Vite forwards requests to the local backend during development, while Caddy handles them in production.

## Technologies

### Frontend

| Technology | Usage |
|---|---|
| React | Components and state management |
| Vite | Development and production builds |
| React Router | Navigation and protected routes |
| JavaScript | Application logic |
| HTML and JSX | Page structure |
| CSS Modules | Styling |
| Fetch API | Communication with the backend |
| JWT | Authentication |

### Backend

The frontend communicates with a REST API built with Java and Javalin.

### Deployment

- GitHub Actions
- DigitalOcean
- Caddy

## Structure

    src/
    ├── api/
    │   └── apiFacade.js
    ├── components/
    │   ├── auth/
    │   ├── layout/
    │   └── video/
    ├── context/
    │   ├── AuthContext.js
    │   └── AuthProvider.jsx
    ├── pages/
    ├── App.jsx
    ├── main.jsx
    └── index.css

- `api`: Handles communication with the backend.
- `components`: Reusable components used throughout the application.
- `context`: Handles authentication state.
- `pages`: Components representing the different pages.
- `App.jsx`: Application structure and routing.
- `main.jsx`: Entry point of the application.
- `index.css`: Global styling.

Styling is divided into global CSS and CSS Modules. Global CSS contains shared styling, while CSS Modules contain styling specific to individual pages and components.

### Routes

| Path | Page | Login required |
|---|---|---|
| /studio | Video generation | No |
| /studio/library | Video library | Yes |
| /studio/library/:id | Saved video | Yes |
| /login | Login | No |
| /register | Registration | No |
| * | Page not found | No |

## Functionality

### Visitors

- Generate quiz videos based on a topic.
- Follow the progress of video generation.
- Watch generated videos.
- Register and log in.

### Registered users

- Save generated videos.
- Download videos.
- View and search saved videos.
- Delete saved videos.
- Log out.

### Authentication

Authentication is handled using JWT.

React Context is used to share authentication state between components. Protected routes prevent users from accessing their personal video library without being logged in.

The API facade handles requests to the backend and includes authentication when required.

### Error handling

The application displays loading states and error messages when requests fail. Buttons are disabled during relevant requests to prevent repeated submissions.

## Deployment

The frontend is deployed to DigitalOcean using GitHub Actions.

When changes are pushed to the main branch, GitHub Actions installs the dependencies, builds the frontend and transfers the production files to the server using rsync over SSH.

Caddy serves the frontend, handles HTTPS and forwards API requests to the backend.

The production build can also be created locally:

    npm run build

The generated files are placed in the `dist` folder.

## Future improvements

- Reduce video generation time.
- Add more options for customizing generated videos.
- Improve feedback when video generation fails.
