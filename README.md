# SlotSwapper

A peer-to-peer time-slot scheduling application that allows users to swap calendar events with each other.

## Overview

SlotSwapper enables users to manage their calendar events and exchange time slots with other users. Users can mark their busy events as "swappable," browse available slots from others, and request swaps. When a swap is accepted, both users' calendars are updated automatically.

## Features

- **User Authentication**: Secure email/password authentication using Supabase Auth
- **Event Management**: Create, view, update, and delete calendar events
- **Slot Status Management**: Mark events as BUSY, SWAPPABLE, or SWAP_PENDING
- **Marketplace**: Browse available swappable slots from other users
- **Swap Requests**: Request to swap your slots with others
- **Request Management**: View and respond to incoming/outgoing swap requests
- **Real-time Updates**: Automatic calendar updates after successful swaps

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Backend & Database
- **Supabase** for:
  - PostgreSQL database
  - Authentication (JWT-based)
  - Row Level Security (RLS)
  - Real-time subscriptions (optional)

## Project Structure

```
src/
├── components/
│   ├── auth/              # Authentication components
│   │   ├── AuthPage.tsx   # Main auth page
│   │   ├── SignIn.tsx     # Sign in form
│   │   └── SignUp.tsx     # Sign up form
│   ├── dashboard/         # Calendar/event management
│   │   ├── Dashboard.tsx  # Main dashboard
│   │   ├── EventCard.tsx  # Event display card
│   │   └── CreateEventModal.tsx
│   ├── marketplace/       # Swap marketplace
│   │   ├── Marketplace.tsx
│   │   └── SwapModal.tsx
│   ├── requests/          # Swap request management
│   │   └── Requests.tsx
│   └── layout/            # Layout components
│       ├── Header.tsx
│       └── MainLayout.tsx
├── contexts/
│   └── AuthContext.tsx    # Authentication context
├── lib/
│   ├── api/               # API utilities
│   │   ├── events.ts      # Event CRUD operations
│   │   └── swaps.ts       # Swap logic operations
│   ├── supabase.ts        # Supabase client config
│   ├── types.ts           # TypeScript types
│   └── utils.ts           # Helper functions
└── App.tsx                # Main app component
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- A Supabase account

### 1. Clone the Repository

```bash
git clone <repository-url>
cd slotswapper
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your credentials
3. Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set Up Database

1. In your Supabase project, go to the SQL Editor
2. Copy the contents of `database-setup.sql` from the project root
3. Execute the SQL to create all necessary tables, policies, and triggers

The database schema includes:
- **profiles**: User profile information
- **events**: Calendar events with status tracking
- **swap_requests**: Swap request management

### 5. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 6. Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

**Note about TypeScript**: The application uses Supabase's generic Database types which can cause strict TypeScript checking to show errors with `tsc`. However, the application builds successfully with Vite and works correctly at runtime. This is a known limitation with Supabase's auto-generated types. For production use, you can generate precise types from your Supabase schema using the Supabase CLI.

## API Endpoints (Client-Side Functions)

### Authentication
- `signUp(email, password, name)` - Create new user account
- `signIn(email, password)` - Authenticate user
- `signOut()` - Sign out current user

### Events API (`src/lib/api/events.ts`)
- `getMyEvents()` - Get all events for the current user
- `getSwappableSlots()` - Get all swappable slots from other users
- `createEvent(event)` - Create a new event
- `updateEvent(eventId, updates)` - Update an event
- `deleteEvent(eventId)` - Delete an event
- `getEventById(eventId)` - Get a specific event

### Swaps API (`src/lib/api/swaps.ts`)
- `createSwapRequest(mySlotId, theirSlotId)` - Request a swap
  - Validates both slots are swappable
  - Sets both slots to SWAP_PENDING
  - Creates swap request record
- `respondToSwapRequest(requestId, accept)` - Accept or reject a swap
  - If rejected: Sets both slots back to SWAPPABLE
  - If accepted: Swaps slot ownership and sets both to BUSY
- `getIncomingRequests()` - Get swap requests received
- `getOutgoingRequests()` - Get swap requests sent
- `getMySwapRequests()` - Get all swap requests (incoming + outgoing)

## User Flow

### 1. Authentication
- New users sign up with name, email, and password
- Returning users sign in with email and password
- Profile is automatically created via database trigger

### 2. Create Events
- Click "New Event" on the dashboard
- Enter event title, date, start time, and end time
- Event is created with BUSY status by default

### 3. Make Slot Swappable
- On the dashboard, click "Make Swappable" on any BUSY event
- Event becomes visible in the marketplace to other users

### 4. Browse Marketplace
- Navigate to "Marketplace" to see all available swappable slots
- View slot details including title, time, and owner

### 5. Request a Swap
- Click "Request Swap" on a marketplace slot
- Select one of your swappable slots to offer
- Submit the swap request

### 6. Manage Requests
- Navigate to "Requests" to see incoming and outgoing requests
- For incoming requests:
  - Review the offered slot vs your slot
  - Accept or reject the request
- For outgoing requests:
  - View status (PENDING, ACCEPTED, or REJECTED)

### 7. After Swap Acceptance
- Both slots automatically swap owners
- Both slots are set back to BUSY status
- Calendars update immediately

## Database Schema

### profiles
- `id` (uuid, FK to auth.users)
- `name` (text)
- `email` (text, unique)
- `created_at` (timestamp)

### events
- `id` (uuid, PK)
- `user_id` (uuid, FK to profiles)
- `title` (text)
- `start_time` (timestamp)
- `end_time` (timestamp)
- `status` (enum: BUSY, SWAPPABLE, SWAP_PENDING)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### swap_requests
- `id` (uuid, PK)
- `requester_id` (uuid, FK to profiles)
- `requester_slot_id` (uuid, FK to events)
- `receiver_id` (uuid, FK to profiles)
- `receiver_slot_id` (uuid, FK to events)
- `status` (enum: PENDING, ACCEPTED, REJECTED)
- `created_at` (timestamp)
- `updated_at` (timestamp)

## Security

The application implements Row Level Security (RLS) policies to ensure:
- Users can only view and modify their own events
- Users can view swappable events from other users
- Users can only create swap requests for their own slots
- Only the receiver can respond to a swap request
- All operations are authenticated

## Design Choices

### Authentication
- Chose Supabase Auth for JWT-based authentication
- Automatic profile creation via database trigger
- Session persistence across page reloads

### Swap Logic
- Two-phase slot status: SWAPPABLE → SWAP_PENDING → BUSY
- SWAP_PENDING prevents slots from being used in multiple swap requests
- Transaction-like behavior: rejected swaps restore original state

### UI/UX
- Color-coded event cards (gray=BUSY, green=SWAPPABLE, yellow=PENDING)
- Modal-based forms for creating events and requesting swaps
- Separate views for different concerns (Dashboard, Marketplace, Requests)
- Responsive design with Tailwind CSS

### State Management
- React Context for authentication state
- Local component state for UI interactions
- Manual refresh buttons for data fetching (simple and reliable)

## Challenges Faced

1. **Database Transaction Safety**: Implemented careful error handling in swap operations to ensure both slots are updated atomically
2. **RLS Policy Design**: Balanced security with usability by creating specific policies for each operation type
3. **Slot Status Management**: Designed a state machine to prevent race conditions in concurrent swap requests
4. **Type Safety**: Created comprehensive TypeScript types for all database models and API responses

## Assumptions

1. Users trust each other to make fair swap requests
2. Time zones are handled client-side (browser's local timezone)
3. No calendar integration (iCal, Google Calendar, etc.)
4. Swap requests are processed immediately (no scheduled swaps)
5. Users cannot cancel pending swap requests (receiver must reject)
6. Only one-to-one swaps (no group swaps or complex exchanges)

## Future Enhancements

- Real-time notifications using Supabase Realtime
- Email notifications for swap requests
- Calendar view instead of list view
- Recurring events
- Time zone selection
- Calendar integration (Google Calendar, iCal)
- Swap request cancellation
- Multi-user swaps
- Filtering and search in marketplace
- User profiles with preferences

## Testing

To test the swap functionality:

1. Create two user accounts
2. In User A's dashboard, create an event and mark it as swappable
3. In User B's dashboard, create an event and mark it as swappable
4. User B goes to marketplace and requests a swap with User A's slot
5. User A goes to requests page and accepts the swap
6. Both users' dashboards should now show the swapped events

## License

MIT

## Support

For issues or questions, please open an issue in the GitHub repository.
