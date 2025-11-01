# Islamic Audio App

A Spotify-like mobile application for streaming Islamic audio content built with React Native Expo and Django REST Framework.

## Overview

The Islamic Audio App is a comprehensive mobile application that allows users to browse, search, and listen to Islamic audio content including Quran recitations, lectures, nasheeds, and podcasts. The app features user authentication, playlist management, favorites, listening history, and offline downloads.

## Tech Stack

### Backend
- **Django 5.0** - Web framework
- **Django REST Framework** - API development
- **SQLite** - Database (default Django database as requested)
- **JWT Authentication** - djangorestframework-simplejwt
- **CORS Headers** - django-cors-headers

### Frontend
- **React Native Expo** - Mobile framework
- **React Navigation** - Navigation (Bottom Tabs & Stack)
- **Expo AV** - Audio playback
- **Axios** - HTTP client
- **AsyncStorage** - Local storage

## Project Structure

```
islamic-audio-app/
├── backend/
│   ├── api/                      # Django app
│   │   ├── models.py            # Database models
│   │   ├── serializers.py       # DRF serializers
│   │   ├── views.py             # API views
│   │   ├── urls.py              # API routes
│   │   └── admin.py             # Admin configuration
│   ├── islamic_audio_backend/   # Project settings
│   │   ├── settings.py          # Django settings
│   │   └── urls.py              # Main URL configuration
│   ├── manage.py                # Django CLI
│   └── requirements.txt         # Python dependencies
│
└── frontend/
    ├── src/
    │   ├── context/             # React Context providers
    │   │   ├── AuthContext.js   # Authentication state
    │   │   └── PlayerContext.js # Audio player state
    │   ├── navigation/          # Navigation structure
    │   │   └── AppNavigator.js  # Main navigation
    │   ├── screens/             # App screens
    │   │   ├── LoginScreen.js
    │   │   ├── RegisterScreen.js
    │   │   ├── HomeScreen.js
    │   │   ├── LibraryScreen.js
    │   │   ├── SearchScreen.js
    │   │   ├── ProfileScreen.js
    │   │   └── Detail screens...
    │   └── services/            # API services
    │       └── api.js           # API client
    ├── App.js                   # Main app component
    └── package.json             # Dependencies
```

## Features

### Authentication
- User registration (email verification skipped as requested)
- User login with JWT tokens
- Secure token storage in AsyncStorage
- Auto-login on app restart

### Browse Content
- Categories (Quran, Lectures, Nasheeds, Podcasts)
- Popular tracks
- Recently added tracks
- Reciters with country information
- Albums with cover images

### Audio Player
- Play/pause controls
- Seek functionality
- Skip forward/backward (10 seconds)
- Play tracking and listening history
- Background audio playback

### Library
- Create and manage playlists
- Add/remove tracks from playlists
- Favorites collection
- Listening history
- Private/public playlists

### Search
- Search tracks by title or reciter
- Search reciters by name or country
- Search albums by title
- Tab-based search results

### User Profile
- View user information
- Account settings
- Logout functionality

## Database Models

### User
- Custom user model extending AbstractUser
- Profile image, bio, and timestamps

### Category
- Name, description, icon
- Used to organize content

### Reciter
- Name (English and Arabic)
- Bio, image, country
- Related tracks and albums

### Album
- Title (English and Arabic)
- Cover image, description
- Related to reciter and category
- Release date

### Track
- Title (English and Arabic)
- Audio file URL
- Duration, track number
- Play count tracking
- Related to reciter, album, and category

### Playlist
- User-created collections
- Public/private visibility
- Many-to-many relationship with tracks

### Favorite
- User's favorited tracks
- One-to-one relationship per user/track

### ListeningHistory
- Track playback history
- Duration listened tracking

### Download
- Offline download tracking
- One-to-one relationship per user/track

## API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/refresh/` - Refresh JWT token
- `GET /api/auth/me/` - Get current user

### Content
- `GET /api/categories/` - List categories
- `GET /api/reciters/` - List reciters
- `GET /api/reciters/?search=query` - Search reciters
- `GET /api/albums/` - List albums
- `GET /api/tracks/` - List tracks
- `GET /api/tracks/popular/` - Popular tracks
- `GET /api/tracks/recent/` - Recent tracks
- `GET /api/tracks/?search=query` - Search tracks

### User Library
- `GET /api/playlists/` - User playlists
- `POST /api/playlists/` - Create playlist
- `POST /api/playlists/{id}/add_track/` - Add track to playlist
- `POST /api/playlists/{id}/remove_track/` - Remove track
- `GET /api/favorites/` - User favorites
- `POST /api/favorites/` - Add favorite
- `GET /api/history/` - Listening history
- `GET /api/downloads/` - Downloaded tracks

## Running the Project

### Backend
```bash
cd backend
python manage.py runserver 0.0.0.0:8000
```

### Frontend
```bash
cd frontend
npm start
```

## Development Notes

- Email verification is skipped as requested by the user
- SQLite database is used (default Django database)
- Backend runs on port 8000
- Frontend uses Expo Go for development
- Audio playback configured for iOS silent mode and background playback
- Islamic-themed UI with green color scheme (#2E7D32)

## Security

- JWT token-based authentication
- Playlist ownership validation
- Protected API endpoints
- Secure password storage
- Token refresh mechanism

## Recent Changes

- Fixed playlist security vulnerability (users can only edit/delete their own playlists)
- Implemented complete navigation structure with bottom tabs
- Created all main screens (Home, Library, Search, Profile)
- Integrated audio playback with Expo AV
- Added search functionality across tracks, reciters, and albums

## Future Enhancements

- Social features (sharing playlists)
- Audio quality selection
- Sleep timer and playback speed controls
- Admin panel for content management
- Push notifications
- Prayer times and Qibla direction
