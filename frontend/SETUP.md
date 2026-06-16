# Workout Frontend — Setup & Development Guide

## Quick Start

### Prerequisites
- **Node.js** 16+ ([Download](https://nodejs.org/))
- **npm** 8+ (comes with Node.js)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:
   ```
   REACT_APP_API_BASE_URL=http://localhost:8080
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

   The app will open at [http://localhost:3000](http://localhost:3000)

4. **Start the backend (in another terminal):**
   ```bash
   cd ../backend
   go run main.go
   ```

## Available Scripts

### `npm start`
Runs the app in development mode with hot reload.

### `npm test`
Launches the test suite in watch mode.

```bash
# Run all tests
npm test

# Run specific test file
npm test -- FE-066

# Run tests once (CI mode)
npm test -- --watchAll=false
```

### `npm run build`
Builds the app for production in the `build/` directory.

```bash
npm run build
```

## Project Structure

```
src/
├── app/                          # App initialization
├── assets/                       # Images, icons, static files
├── components/
│   ├── ui/                       # Reusable UI components (Button, Card, etc)
│   ├── forms/                    # Form components (Input, Select, etc)
│   ├── layout/                   # Layout components (Header, Nav, etc)
│   ├── feedback/                 # Feedback components (Loader, Toast, etc)
│   └── [feature]/                # Feature-specific components
├── features/
│   ├── auth/                     # Authentication flows
│   ├── profile/                  # Profile management
│   ├── dashboard/                # Dashboard pages
│   ├── plans/                    # Workout plans
│   ├── workouts/                 # Workout sessions
│   └── progress/                 # Progress tracking
├── hooks/                        # Custom React hooks
├── lib/                          # Utility libraries
├── pages/                        # Page components (one per route)
├── routes/                       # Route definitions
├── services/
│   ├── api.js                    # Centralized Axios instance
│   ├── auth.js                   # Auth API calls
│   ├── tokenStorage.js           # Token persistence
│   └── *.js                      # Other API services
├── store/                        # Zustand state management
├── utils/                        # Helper functions (formatters, etc)
└── App.js                        # Root component
```

## Environment Variables

| Variable | Description | Example |
|----------|---|---|
| `REACT_APP_API_BASE_URL` | Backend API base URL | `http://localhost:8080` |
| `PORT` | Dev server port (optional) | `3000` |

## Key Configuration Files

### Axios API Instance (`src/services/api.js`)
Centralized Axios instance for all backend communication. All API calls go through this instance.

```javascript
import api from './services/api';
api.get('/endpoint')
api.post('/endpoint', data)
api.put('/endpoint', data)
```

### Auth Store (`src/store/authStore.js`)
Zustand store for authentication state. Manages user, tokens, and session status.

```javascript
import useAuthStore from './store/authStore';

const { user, isAuthenticated, accessToken } = useAuthStore();
```

### Route Definitions (`src/routes/`)
React Router v7 configuration. Routes are lazy-loaded for code splitting.

## Testing

### Running Tests
```bash
# Run all tests
npm test -- --watchAll=false

# Run specific suite
npm test -- --testPathPattern="utils" --watchAll=false

# Run with coverage
npm test -- --coverage --watchAll=false
```

### Test Suites
- **Utils Tests**: Formatter functions, helpers
- **Component Tests**: UI components (Button, Card, Input, Loader)
- **Auth Tests**: Login, logout, session management
- **Form Tests**: Profile forms, input validation

## Development Workflow

### Creating a New Component

1. **Create component file** in appropriate folder:
   ```jsx
   // src/components/ui/MyComponent.js
   function MyComponent({ prop1, prop2 }) {
     return <div>{prop1}</div>;
   }
   export default MyComponent;
   ```

2. **Create test file**:
   ```bash
   # Create src/components/ui/MyComponent.test.js
   ```

3. **Use in your page**:
   ```jsx
   import MyComponent from '../components/ui/MyComponent';
   ```

### Adding an API Endpoint

1. **Create service function** in `src/services/[feature].js`:
   ```javascript
   export const fetchData = async () => {
     const response = await api.get('/endpoint');
     return getResponseData(response);
   };
   ```

2. **Use in component**:
   ```javascript
   const [data, setData] = useState(null);
   useEffect(() => {
     fetchData().then(setData);
   }, []);
   ```

3. **Update store if needed**:
   ```javascript
   const store = useMyStore();
   store.setData(data);
   ```

## Common Tasks

### Formatting Numbers
```javascript
import { formatNumber, formatWeight } from './utils/formatters';

formatNumber(123.456, 2) // "123.46"
formatWeight(85.5, 'kg') // "85.5 kg"
```

### Handling Auth
```javascript
import useAuthStore from './store/authStore';

const { user, isAuthenticated, clearSession } = useAuthStore();

// Login
await login(credentials);

// Logout
await logout(refreshToken);
```

### API Error Handling
```javascript
import { getApiErrorMessage, isUnauthorizedError } from './utils/apiError';

try {
  await apiCall();
} catch (error) {
  if (isUnauthorizedError(error)) {
    // Handle 401
  }
  const message = getApiErrorMessage(error);
  // Show error to user
}
```

## Build & Deployment

### Production Build
```bash
npm run build
```

Creates optimized build in `build/` folder.

### Deployment Checklist
- [ ] Backend API URL set correctly in `.env.production`
- [ ] All tests passing (`npm test -- --watchAll=false`)
- [ ] Build succeeds without warnings (`npm run build`)
- [ ] No console errors in browser
- [ ] Responsive design tested on mobile

## Troubleshooting

### Port 3000 Already in Use
```bash
# On macOS/Linux
kill -9 $(lsof -ti :3000)

# Or specify different port
PORT=3001 npm start
```

### API Connection Issues
- Verify backend is running (`go run main.go`)
- Check `REACT_APP_API_BASE_URL` in `.env`
- Ensure backend CORS allows `localhost:3000`
- Check network tab in browser DevTools

### Tests Failing
- Run `npm test -- --watchAll=false` to see full output
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear build cache: `rm -rf build`

## Contributing

- Follow the established folder structure
- Create tests for new features
- Use shared UI components from `src/components/ui`
- Use centralized Axios instance from `src/services/api.js`
- Keep components focused and reusable

## Getting Help

Refer to:
- **API Integration**: [API_INTEGRATION.md](./API_INTEGRATION.md)
- **Component Guide**: [COMPONENTS.md](./COMPONENTS.md)
- **Backend API**: Check backend README
