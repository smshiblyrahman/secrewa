# SecureWA - Complete WhatsApp Clone Development Prompt for Cursor IDE

## 🎯 Project Overview

Build a **production-ready, end-to-end encrypted messaging application** called **SecureWA** - a complete WhatsApp clone with the following capabilities:

- Real-time text messaging with E2E encryption
- Voice and video calls using WebRTC
- Media sharing (images, videos, audio, documents)
- Group chats and broadcast channels
- Voice messages
- Message status (sent, delivered, read)
- Typing indicators and online presence
- Push notifications
- Message search
- Profile management
- Contact synchronization
- Disappearing messages
- Message reactions and replies

---

## 📋 Technology Stack Specification

### Backend Services (Microservices Architecture)

#### Core Technologies
```yaml
Language: TypeScript with Node.js 20.x
Framework: NestJS 10.x (for microservices)
API Gateway: Kong 3.x or custom NestJS gateway
Message Queue: RabbitMQ 3.12.x
WebSocket: Socket.io 4.x
WebRTC Signaling: Custom implementation with Socket.io
Real-time Database: Redis 7.x
Primary Database: PostgreSQL 16.x with TimescaleDB extension
Document Store: MongoDB 7.x
Search Engine: Elasticsearch 8.x
Cache: Redis (separate instance)
Object Storage: MinIO (S3-compatible)
TURN/STUN: Coturn
Media Processing: FFmpeg via fluent-ffmpeg
```

#### Microservices List
1. **api-gateway** - Entry point, routing, rate limiting
2. **auth-service** - Authentication, JWT, sessions
3. **user-service** - User profiles, contacts
4. **message-service** - Message delivery, storage
5. **media-service** - File uploads, processing
6. **call-service** - WebRTC signaling, call management
7. **notification-service** - Push notifications, email, SMS
8. **presence-service** - Online status, typing indicators
9. **group-service** - Group management, permissions
10. **search-service** - Message and user search

### Frontend Application

```yaml
Web Framework: React 18.x with TypeScript
State Management: Redux Toolkit + RTK Query
UI Library: Material-UI v5 (MUI)
Real-time: Socket.io-client
WebRTC: simple-peer
Encryption: @peculiar/webcrypto (Web Crypto API)
Local Storage: Dexie.js (IndexedDB wrapper)
Build Tool: Vite 5.x
PWA: Workbox
Icons: Lucide React
Animations: Framer Motion
Form Handling: React Hook Form + Zod
```

### Mobile Application (Optional Phase 2)

```yaml
Framework: React Native 0.73.x
Navigation: React Navigation 6.x
State: Redux Toolkit
Push: React Native Firebase
```

### DevOps & Infrastructure

```yaml
Containerization: Docker 24.x
Orchestration: Docker Compose (dev), Kubernetes (prod)
CI/CD: GitHub Actions
Monitoring: Prometheus + Grafana
Logging: ELK Stack (Elasticsearch, Logstash, Kibana)
Tracing: Jaeger
API Documentation: Swagger/OpenAPI 3.0
Testing: Jest, Supertest, Playwright
Code Quality: ESLint, Prettier, Husky
```

---

## 🏗️ Project Structure

```
securewa/
├── backend/
│   ├── packages/
│   │   ├── common/                    # Shared utilities, types, decorators
│   │   │   ├── src/
│   │   │   │   ├── decorators/
│   │   │   │   ├── filters/
│   │   │   │   ├── guards/
│   │   │   │   ├── interceptors/
│   │   │   │   ├── interfaces/
│   │   │   │   ├── utils/
│   │   │   │   └── constants/
│   │   │   ├── package.json
│   │   │   └── tsconfig.json
│   │   └── proto/                     # Protocol Buffers (if needed)
│   │
│   ├── services/
│   │   ├── api-gateway/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── config/
│   │   │   │   ├── middleware/
│   │   │   │   ├── filters/
│   │   │   │   └── guards/
│   │   │   ├── Dockerfile
│   │   │   ├── package.json
│   │   │   └── tsconfig.json
│   │   │
│   │   ├── auth-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── auth/
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   ├── auth.module.ts
│   │   │   │   │   ├── dto/
│   │   │   │   │   ├── strategies/
│   │   │   │   │   └── guards/
│   │   │   │   ├── session/
│   │   │   │   ├── token/
│   │   │   │   ├── verification/
│   │   │   │   └── database/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   ├── user-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── user/
│   │   │   │   │   ├── user.controller.ts
│   │   │   │   │   ├── user.service.ts
│   │   │   │   │   ├── user.module.ts
│   │   │   │   │   ├── entities/
│   │   │   │   │   ├── dto/
│   │   │   │   │   └── repositories/
│   │   │   │   ├── contact/
│   │   │   │   ├── profile/
│   │   │   │   └── privacy/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   ├── message-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── message/
│   │   │   │   │   ├── message.gateway.ts      # WebSocket gateway
│   │   │   │   │   ├── message.service.ts
│   │   │   │   │   ├── message.controller.ts
│   │   │   │   │   ├── message.module.ts
│   │   │   │   │   ├── entities/
│   │   │   │   │   ├── dto/
│   │   │   │   │   └── repositories/
│   │   │   │   ├── chat/
│   │   │   │   ├── delivery/
│   │   │   │   ├── queue/
│   │   │   │   └── encryption/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   ├── media-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── upload/
│   │   │   │   ├── processing/
│   │   │   │   ├── storage/
│   │   │   │   └── compression/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   ├── call-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── call/
│   │   │   │   │   ├── call.gateway.ts
│   │   │   │   │   ├── call.service.ts
│   │   │   │   │   └── call.module.ts
│   │   │   │   ├── signaling/
│   │   │   │   ├── turn/
│   │   │   │   └── recording/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   ├── notification-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── push/
│   │   │   │   ├── email/
│   │   │   │   ├── sms/
│   │   │   │   └── queue/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   ├── presence-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── presence/
│   │   │   │   │   ├── presence.gateway.ts
│   │   │   │   │   ├── presence.service.ts
│   │   │   │   │   └── presence.module.ts
│   │   │   │   ├── typing/
│   │   │   │   └── status/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   ├── group-service/
│   │   │   ├── src/
│   │   │   │   ├── main.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   ├── group/
│   │   │   │   ├── member/
│   │   │   │   ├── permission/
│   │   │   │   └── channel/
│   │   │   ├── Dockerfile
│   │   │   └── package.json
│   │   │
│   │   └── search-service/
│   │       ├── src/
│   │       │   ├── main.ts
│   │       │   ├── app.module.ts
│   │       │   ├── search/
│   │       │   ├── indexing/
│   │       │   └── elasticsearch/
│   │       ├── Dockerfile
│   │       └── package.json
│   │
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   └── README.md
│
├── frontend/
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── manifest.json
│   │   ├── service-worker.js
│   │   └── icons/
│   │
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── vite-env.d.ts
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button/
│   │   │   │   ├── Input/
│   │   │   │   ├── Modal/
│   │   │   │   ├── Avatar/
│   │   │   │   └── Loader/
│   │   │   ├── chat/
│   │   │   │   ├── ChatList/
│   │   │   │   ├── ChatWindow/
│   │   │   │   ├── MessageBubble/
│   │   │   │   ├── MessageInput/
│   │   │   │   ├── EmojiPicker/
│   │   │   │   └── VoiceRecorder/
│   │   │   ├── call/
│   │   │   │   ├── IncomingCall/
│   │   │   │   ├── ActiveCall/
│   │   │   │   └── CallControls/
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm/
│   │   │   │   ├── RegisterForm/
│   │   │   │   └── VerificationForm/
│   │   │   └── profile/
│   │   │       ├── ProfileView/
│   │   │       ├── ProfileEdit/
│   │   │       └── SettingsPanel/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── authSlice.ts
│   │   │   │   ├── authAPI.ts
│   │   │   │   └── authThunks.ts
│   │   │   ├── chat/
│   │   │   │   ├── chatSlice.ts
│   │   │   │   ├── chatAPI.ts
│   │   │   │   └── chatSelectors.ts
│   │   │   ├── message/
│   │   │   │   ├── messageSlice.ts
│   │   │   │   ├── messageAPI.ts
│   │   │   │   └── messageThunks.ts
│   │   │   ├── user/
│   │   │   ├── call/
│   │   │   ├── notification/
│   │   │   └── presence/
│   │   │
│   │   ├── services/
│   │   │   ├── api/
│   │   │   │   ├── apiClient.ts
│   │   │   │   ├── endpoints.ts
│   │   │   │   └── interceptors.ts
│   │   │   ├── socket/
│   │   │   │   ├── socketClient.ts
│   │   │   │   ├── socketEvents.ts
│   │   │   │   └── socketMiddleware.ts
│   │   │   ├── webrtc/
│   │   │   │   ├── WebRTCManager.ts
│   │   │   │   ├── PeerConnection.ts
│   │   │   │   └── MediaStreamManager.ts
│   │   │   ├── encryption/
│   │   │   │   ├── EncryptionService.ts
│   │   │   │   ├── KeyManager.ts
│   │   │   │   └── CryptoUtils.ts
│   │   │   ├── storage/
│   │   │   │   ├── IndexedDBService.ts
│   │   │   │   ├── CacheService.ts
│   │   │   │   └── StorageKeys.ts
│   │   │   └── notification/
│   │   │       ├── PushNotificationService.ts
│   │   │       └── NotificationManager.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useSocket.ts
│   │   │   ├── useChat.ts
│   │   │   ├── useMessages.ts
│   │   │   ├── useWebRTC.ts
│   │   │   ├── useMediaUpload.ts
│   │   │   ├── useEncryption.ts
│   │   │   └── usePresence.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── AuthPage.tsx
│   │   │   ├── HomePage.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── SettingsPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   │
│   │   ├── routes/
│   │   │   ├── AppRouter.tsx
│   │   │   ├── PrivateRoute.tsx
│   │   │   └── PublicRoute.tsx
│   │   │
│   │   ├── store/
│   │   │   ├── store.ts
│   │   │   ├── rootReducer.ts
│   │   │   └── middleware.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── dateUtils.ts
│   │   │   ├── fileUtils.ts
│   │   │   ├── validationUtils.ts
│   │   │   └── formatUtils.ts
│   │   │
│   │   ├── types/
│   │   │   ├── user.types.ts
│   │   │   ├── message.types.ts
│   │   │   ├── chat.types.ts
│   │   │   ├── call.types.ts
│   │   │   └── api.types.ts
│   │   │
│   │   ├── constants/
│   │   │   ├── apiConstants.ts
│   │   │   ├── appConstants.ts
│   │   │   └── socketEvents.ts
│   │   │
│   │   └── styles/
│   │       ├── theme.ts
│   │       ├── globalStyles.ts
│   │       └── variables.css
│   │
│   ├── .env.example
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── README.md
│
├── infrastructure/
│   ├── kubernetes/
│   │   ├── namespace.yaml
│   │   ├── configmaps/
│   │   ├── secrets/
│   │   ├── deployments/
│   │   ├── services/
│   │   ├── ingress/
│   │   └── monitoring/
│   │
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── modules/
│   │
│   └── scripts/
│       ├── setup-dev.sh
│       ├── deploy.sh
│       └── backup.sh
│
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   └── DEVELOPMENT.md
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── cd.yml
│       └── tests.yml
│
├── docker-compose.yml
├── docker-compose.dev.yml
├── .gitignore
├── README.md
└── LICENSE
```

---

## 📊 Database Schemas

### PostgreSQL Schema (User Service)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    country_code VARCHAR(5) NOT NULL,
    username VARCHAR(50) UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    bio TEXT,
    profile_photo_url TEXT,
    profile_photo_thumbnail_url TEXT,
    public_key TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, deleted
    is_verified BOOLEAN DEFAULT FALSE,
    last_seen_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_status ON users(status);

-- Contacts table
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contact_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    nickname VARCHAR(100),
    is_blocked BOOLEAN DEFAULT FALSE,
    is_favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, contact_user_id),
    CHECK (user_id != contact_user_id)
);

CREATE INDEX idx_contacts_user_id ON contacts(user_id);
CREATE INDEX idx_contacts_contact_user_id ON contacts(contact_user_id);

-- Chats table
CREATE TABLE chats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_type VARCHAR(20) NOT NULL, -- private, group, channel
    name VARCHAR(100), -- for groups/channels
    description TEXT,
    avatar_url TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_message_at TIMESTAMP WITH TIME ZONE,
    is_archived BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_chats_type ON chats(chat_type);
CREATE INDEX idx_chats_created_by ON chats(created_by);
CREATE INDEX idx_chats_last_message ON chats(last_message_at DESC);

-- Chat participants
CREATE TABLE chat_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member', -- owner, admin, member
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    left_at TIMESTAMP WITH TIME ZONE,
    is_muted BOOLEAN DEFAULT FALSE,
    muted_until TIMESTAMP WITH TIME ZONE,
    unread_count INTEGER DEFAULT 0,
    last_read_message_id UUID,
    UNIQUE(chat_id, user_id)
);

CREATE INDEX idx_participants_chat ON chat_participants(chat_id);
CREATE INDEX idx_participants_user ON chat_participants(user_id);
CREATE INDEX idx_participants_role ON chat_participants(role);

-- Device tokens for push notifications
CREATE TABLE device_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    device_type VARCHAR(20) NOT NULL, -- web, ios, android
    device_id VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, device_id)
);

CREATE INDEX idx_device_tokens_user ON device_tokens(user_id);
CREATE INDEX idx_device_tokens_active ON device_tokens(is_active);

-- Sessions table
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token TEXT NOT NULL,
    device_id VARCHAR(255) NOT NULL,
    device_info JSONB,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_refresh_token ON sessions(refresh_token);
CREATE INDEX idx_sessions_expires ON sessions(expires_at);

-- Privacy settings
CREATE TABLE privacy_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    last_seen_visibility VARCHAR(20) DEFAULT 'everyone', -- everyone, contacts, nobody
    profile_photo_visibility VARCHAR(20) DEFAULT 'everyone',
    about_visibility VARCHAR(20) DEFAULT 'everyone',
    read_receipts_enabled BOOLEAN DEFAULT TRUE,
    group_add_permission VARCHAR(20) DEFAULT 'everyone', -- everyone, contacts, nobody
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_privacy_settings_user ON privacy_settings(user_id);

-- Verification codes
CREATE TABLE verification_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(20) NOT NULL,
    code VARCHAR(6) NOT NULL,
    attempts INTEGER DEFAULT 0,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_verification_phone ON verification_codes(phone_number);
CREATE INDEX idx_verification_expires ON verification_codes(expires_at);
```

### MongoDB Schema (Message Service)

```javascript
// Messages collection
{
  _id: ObjectId,
  message_id: String (UUID),
  chat_id: String (UUID),
  sender_id: String (UUID),
  
  // Message content
  message_type: String, // text, image, video, audio, document, voice, location, contact
  encrypted_content: String, // Base64 encrypted
  encryption_metadata: {
    algorithm: String, // AES-256-GCM
    iv: String, // Initialization vector
    key_version: Number
  },
  
  // Reply/Forward
  reply_to_message_id: String (UUID),
  forwarded_from_chat_id: String (UUID),
  forwarded_from_message_id: String (UUID),
  
  // Media metadata
  media: {
    file_id: String,
    url: String,
    thumbnail_url: String,
    file_name: String,
    file_size: Number,
    mime_type: String,
    duration: Number, // for audio/video
    dimensions: {
      width: Number,
      height: Number
    }
  },
  
  // Status and delivery
  status: String, // sending, sent, delivered, read, failed
  sent_at: Date,
  delivered_at: Date,
  read_at: Date,
  read_by: [String], // array of user IDs for groups
  
  // Reactions
  reactions: [{
    user_id: String,
    emoji: String,
    created_at: Date
  }],
  
  // Metadata
  is_edited: Boolean,
  edited_at: Date,
  is_deleted: Boolean,
  deleted_at: Date,
  delete_for: String, // 'me', 'everyone'
  
  // Disappearing messages
  expires_at: Date,
  
  // Mentions
  mentions: [String], // array of user IDs
  
  created_at: Date,
  updated_at: Date
}

// Indexes
db.messages.createIndex({ chat_id: 1, created_at: -1 });
db.messages.createIndex({ message_id: 1 }, { unique: true });
db.messages.createIndex({ sender_id: 1 });
db.messages.createIndex({ status: 1 });
db.messages.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
```

### Redis Data Structures

```redis
# User session
SET session:{user_id}:{device_id} {
  "userId": "uuid",
  "deviceId": "string",
  "socketId": "string",
  "lastActivity": "timestamp"
}
EXPIRE session:{user_id}:{device_id} 3600

# Online presence
HSET presence:{user_id} online true
HSET presence:{user_id} last_seen {timestamp}
HSET presence:{user_id} socket_ids [socket_id1, socket_id2]
EXPIRE presence:{user_id} 300

# Typing indicators
SETEX typing:{chat_id}:{user_id} 5 1

# Unread message counts
HINCRBY unread:{user_id} {chat_id} 1
HGET unread:{user_id} {chat_id}
HDEL unread:{user_id} {chat_id}

# Message queue for offline users
LPUSH queue:{user_id} {message_json}
LRANGE queue:{user_id} 0 -1
LTRIM queue:{user_id} 0 0

# Rate limiting
INCR ratelimit:{user_id}:{endpoint}:{minute}
EXPIRE ratelimit:{user_id}:{endpoint}:{minute} 60

# Active calls
HSET call:{call_id} status "active"
HSET call:{call_id} participants {json_array}
HSET call:{call_id} started_at {timestamp}
EXPIRE call:{call_id} 3600

# Chat member cache
SADD chat_members:{chat_id} {user_id1} {user_id2} {user_id3}
SMEMBERS chat_members:{chat_id}
EXPIRE chat_members:{chat_id} 3600

# Encryption key cache
SET encryption_key:{user_id}:{key_id} {public_key}
EXPIRE encryption_key:{user_id}:{key_id} 86400
```

---

## 🔧 Implementation Instructions

### Phase 1: Project Setup and Infrastructure (Days 1-3)

#### Step 1.1: Initialize Backend Monorepo

```bash
# Create project structure
mkdir securewa && cd securewa
mkdir -p backend/packages/common backend/services
cd backend

# Initialize root package.json
npm init -y
npm install -D typescript @types/node ts-node nodemon
npm install -D @nestjs/cli
npm install -D eslint prettier husky lint-staged

# Setup workspaces in package.json
{
  "name": "securewa-backend",
  "private": true,
  "workspaces": [
    "packages/*",
    "services/*"
  ]
}

# Initialize NestJS monorepo
nest new api-gateway --directory services/api-gateway --package-manager npm
```

#### Step 1.2: Setup Docker Compose for Development

Create `backend/docker-compose.yml`:

```yaml
version: '3.8'

services:
  # PostgreSQL
  postgres:
    image: postgres:16-alpine
    container_name: securewa-postgres
    environment:
      POSTGRES_USER: securewa
      POSTGRES_PASSWORD: securewa_dev_pass
      POSTGRES_DB: securewa_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./scripts/init-db.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - securewa-network

  # MongoDB
  mongodb:
    image: mongo:7
    container_name: securewa-mongodb
    environment:
      MONGO_INITDB_ROOT_USERNAME: securewa
      MONGO_INITDB_ROOT_PASSWORD: securewa_dev_pass
      MONGO_INITDB_DATABASE: securewa_messages
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    networks:
      - securewa-network

  # Redis (Cache)
  redis-cache:
    image: redis:7-alpine
    container_name: securewa-redis-cache
    ports:
      - "6379:6379"
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_cache_data:/data
    networks:
      - securewa-network

  # Redis (Real-time)
  redis-realtime:
    image: redis:7-alpine
    container_name: securewa-redis-realtime
    ports:
      - "6380:6379"
    volumes:
      - redis_realtime_data:/data
    networks:
      - securewa-network

  # RabbitMQ
  rabbitmq:
    image: rabbitmq:3.12-management-alpine
    container_name: securewa-rabbitmq
    environment:
      RABBITMQ_DEFAULT_USER: securewa
      RABBITMQ_DEFAULT_PASS: securewa_dev_pass
    ports:
      - "5672:5672"
      - "15672:15672"
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    networks:
      - securewa-network

  # Elasticsearch
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: securewa-elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
      - "9300:9300"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
    networks:
      - securewa-network

  # MinIO (S3-compatible storage)
  minio:
    image: minio/minio:latest
    container_name: securewa-minio
    environment:
      MINIO_ROOT_USER: securewa
      MINIO_ROOT_PASSWORD: securewa_dev_pass
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"
    networks:
      - securewa-network

  # Coturn (TURN/STUN server)
  coturn:
    image: coturn/coturn:latest
    container_name: securewa-coturn
    ports:
      - "3478:3478/tcp"
      - "3478:3478/udp"
      - "5349:5349/tcp"
      - "5349:5349/udp"
      - "49152-65535:49152-65535/udp"
    environment:
      - DETECT_EXTERNAL_IP=yes
    command: >
      -n
      --log-file=stdout
      --listening-ip=0.0.0.0
      --listening-port=3478
      --fingerprint
      --lt-cred-mech
      --user=securewa:securewa_turn_pass
      --realm=securewa.local
      --server-name=securewa.local
    networks:
      - securewa-network

volumes:
  postgres_data:
  mongodb_data:
  redis_cache_data:
  redis_realtime_data:
  rabbitmq_data:
  elasticsearch_data:
  minio_data:

networks:
  securewa-network:
    driver: bridge
```

#### Step 1.3: Create Common Package

```bash
cd backend/packages
nest generate library common

# Install common dependencies
cd common
npm install @nestjs/common @nestjs/core rxjs reflect-metadata
npm install class-validator class-transformer
npm install @nestjs/config
npm install uuid date-fns
```

Create `backend/packages/common/src/decorators/current-user.decorator.ts`:

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    return data ? user?.[data] : user;
  },
);
```

Create `backend/packages/common/src/guards/jwt-auth.guard.ts`:

```typescript
import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('Invalid token');
    }
    return user;
  }
}
```

Create `backend/packages/common/src/interfaces/user.interface.ts`:

```typescript
export interface IUser {
  id: string;
  phoneNumber: string;
  username?: string;
  displayName: string;
  bio?: string;
  profilePhotoUrl?: string;
  publicKey: string;
  status: UserStatus;
  lastSeenAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  DELETED = 'deleted',
}

export interface IJwtPayload {
  sub: string; // user id
  phoneNumber: string;
  deviceId: string;
  iat: number;
  exp: number;
}
```

### Phase 2: Authentication Service (Days 4-7)

#### Step 2.1: Create Auth Service

```bash
cd backend/services
nest new auth-service --package-manager npm

cd auth-service
npm install @nestjs/jwt @nestjs/passport passport passport-jwt
npm install @nestjs/typeorm typeorm pg
npm install bcrypt @types/bcrypt
npm install @nestjs/config
npm install class-validator class-transformer
npm install ioredis @nestjs/throttler
npm install twilio # for SMS verification
```

#### Step 2.2: Implement Auth Module Structure

Create `auth-service/src/auth/dto/register.dto.ts`:

```typescript
import { IsString, IsNotEmpty, IsPhoneNumber, MinLength, MaxLength, IsOptional } from 'class-validator';

export class RegisterDto {
  @IsPhoneNumber()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  countryCode: string;

  @IsString()
  @IsNotEmpty()
  verificationCode: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  displayName: string;

  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(50)
  username?: string;

  @IsString()
  @IsNotEmpty()
  publicKey: string; // For E2E encryption

  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @IsOptional()
  deviceInfo?: string;
}
```

Create `auth-service/src/auth/dto/login.dto.ts`:

```typescript
import { IsString, IsNotEmpty, IsPhoneNumber } from 'class-validator';

export class LoginDto {
  @IsPhoneNumber()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  verificationCode: string;

  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @IsOptional()
  deviceInfo?: string;
}
```

Create `auth-service/src/auth/entities/user.entity.ts`:

```typescript
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  phoneNumber: string;

  @Column()
  countryCode: string;

  @Column({ unique: true, nullable: true })
  @Index()
  username?: string;

  @Column()
  displayName: string;

  @Column({ nullable: true })
  bio?: string;

  @Column({ nullable: true })
  profilePhotoUrl?: string;

  @Column({ nullable: true })
  profilePhotoThumbnailUrl?: string;

  @Column({ type: 'text' })
  publicKey: string;

  @Column({ default: 'active' })
  @Index()
  status: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ nullable: true })
  lastSeenAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt?: Date;
}
```

Create `auth-service/src/auth/auth.service.ts`:

```typescript
import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerificationService } from './verification.service';
import { SessionService } from './session.service';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private verificationService: VerificationService,
    private sessionService: SessionService,
  ) {}

  async sendVerificationCode(phoneNumber: string): Promise<{ success: boolean; expiresIn: number }> {
    // Generate 6-digit code
    const code = crypto.randomInt(100000, 999999).toString();
    
    // Store in Redis with 10 minute expiry
    await this.verificationService.storeCode(phoneNumber, code, 600);
    
    // Send SMS via Twilio
    await this.verificationService.sendSMS(phoneNumber, code);
    
    return {
      success: true,
      expiresIn: 600,
    };
  }

  async register(registerDto: RegisterDto): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    // Verify the code
    const isValid = await this.verificationService.verifyCode(
      registerDto.phoneNumber,
      registerDto.verificationCode,
    );

    if (!isValid) {
      throw new BadRequestException('Invalid or expired verification code');
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { phoneNumber: registerDto.phoneNumber },
    });

    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    // Check username uniqueness if provided
    if (registerDto.username) {
      const existingUsername = await this.userRepository.findOne({
        where: { username: registerDto.username },
      });

      if (existingUsername) {
        throw new ConflictException('Username already taken');
      }
    }

    // Create user
    const user = this.userRepository.create({
      phoneNumber: registerDto.phoneNumber,
      countryCode: registerDto.countryCode,
      displayName: registerDto.displayName,
      username: registerDto.username,
      publicKey: registerDto.publicKey,
      isVerified: true,
      status: 'active',
    });

    await this.userRepository.save(user);

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user.id, registerDto.deviceId);

    // Store session
    await this.sessionService.createSession({
      userId: user.id,
      deviceId: registerDto.deviceId,
      deviceInfo: registerDto.deviceInfo,
      refreshToken,
    });

    // Mark verification code as used
    await this.verificationService.markCodeAsUsed(registerDto.phoneNumber);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async login(loginDto: LoginDto): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    // Verify code
    const isValid = await this.verificationService.verifyCode(
      loginDto.phoneNumber,
      loginDto.verificationCode,
    );

    if (!isValid) {
      throw new UnauthorizedException('Invalid verification code');
    }

    // Find user
    const user = await this.userRepository.findOne({
      where: { phoneNumber: loginDto.phoneNumber },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('Account is suspended or deleted');
    }

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user.id, loginDto.deviceId);

    // Create or update session
    await this.sessionService.createSession({
      userId: user.id,
      deviceId: loginDto.deviceId,
      deviceInfo: loginDto.deviceInfo,
      refreshToken,
    });

    // Update last seen
    user.lastSeenAt = new Date();
    await this.userRepository.save(user);

    await this.verificationService.markCodeAsUsed(loginDto.phoneNumber);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      // Verify session exists
      const session = await this.sessionService.getSession(payload.sub, payload.deviceId);
      
      if (!session || session.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Generate new tokens
      return await this.generateTokens(payload.sub, payload.deviceId);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, deviceId: string): Promise<{ success: boolean }> {
    await this.sessionService.deleteSession(userId, deviceId);
    return { success: true };
  }

  private async generateTokens(userId: string, deviceId: string): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = {
      sub: userId,
      deviceId,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '30d',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async validateUser(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user || user.status !== 'active') {
      throw new UnauthorizedException('User not found or inactive');
    }
    return user;
  }
}
```

Create `auth-service/src/auth/verification.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { VerificationCode } from './entities/verification-code.entity';
import { Twilio } from 'twilio';
import * as crypto from 'crypto';

@Injectable()
export class VerificationService {
  private twilioClient: Twilio;

  constructor(
    @InjectRepository(VerificationCode)
    private verificationRepository: Repository<VerificationCode>,
  ) {
    this.twilioClient = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );
  }

  async storeCode(phoneNumber: string, code: string, ttl: number): Promise<void> {
    const expiresAt = new Date(Date.now() + ttl * 1000);

    const verification = this.verificationRepository.create({
      phoneNumber,
      code,
      expiresAt,
      attempts: 0,
    });

    await this.verificationRepository.save(verification);
  }

  async sendSMS(phoneNumber: string, code: string): Promise<void> {
    await this.twilioClient.messages.create({
      body: `Your SecureWA verification code is: ${code}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });
  }

  async verifyCode(phoneNumber: string, code: string): Promise<boolean> {
    const verification = await this.verificationRepository.findOne({
      where: {
        phoneNumber,
        code,
        verifiedAt: null,
        expiresAt: LessThan(new Date()),
      },
      order: {
        createdAt: 'DESC',
      },
    });

    if (!verification) {
      return false;
    }

    // Check attempts
    if (verification.attempts >= 3) {
      return false;
    }

    // Increment attempts
    verification.attempts += 1;
    await this.verificationRepository.save(verification);

    return verification.code === code;
  }

  async markCodeAsUsed(phoneNumber: string): Promise<void> {
    await this.verificationRepository.update(
      { phoneNumber, verifiedAt: null },
      { verifiedAt: new Date() },
    );
  }

  async cleanupExpiredCodes(): Promise<void> {
    await this.verificationRepository.delete({
      expiresAt: LessThan(new Date()),
    });
  }
}
```

Create `auth-service/src/auth/session.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './entities/session.entity';

interface CreateSessionDto {
  userId: string;
  deviceId: string;
  deviceInfo?: string;
  refreshToken: string;
}

@Injectable()
export class SessionService {
  constructor(
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  async createSession(data: CreateSessionDto): Promise<Session> {
    // Check if session exists for this device
    let session = await this.sessionRepository.findOne({
      where: {
        userId: data.userId,
        deviceId: data.deviceId,
      },
    });

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    if (session) {
      // Update existing session
      session.refreshToken = data.refreshToken;
      session.expiresAt = expiresAt;
      session.lastActivityAt = new Date();
    } else {
      // Create new session
      session = this.sessionRepository.create({
        ...data,
        expiresAt,
        deviceInfo: data.deviceInfo ? JSON.parse(data.deviceInfo) : null,
      });
    }

    return await this.sessionRepository.save(session);
  }

  async getSession(userId: string, deviceId: string): Promise<Session | null> {
    return await this.sessionRepository.findOne({
      where: {
        userId,
        deviceId,
      },
    });
  }

  async deleteSession(userId: string, deviceId: string): Promise<void> {
    await this.sessionRepository.delete({
      userId,
      deviceId,
    });
  }

  async deleteAllUserSessions(userId: string): Promise<void> {
    await this.sessionRepository.delete({ userId });
  }

  async updateLastActivity(userId: string, deviceId: string): Promise<void> {
    await this.sessionRepository.update(
      { userId, deviceId },
      { lastActivityAt: new Date() },
    );
  }
}
```

### Phase 3: Message Service with WebSocket (Days 8-14)

#### Step 3.1: Create Message Service

```bash
cd backend/services
nest new message-service --package-manager npm

cd message-service
npm install @nestjs/websockets @nestjs/platform-socket.io
npm install @nestjs/mongoose mongoose
npm install @nestjs/microservices amqplib amqp-connection-manager
npm install socket.io
npm install ioredis
npm install @nestjs/config
```

#### Step 3.2: Implement WebSocket Gateway

Create `message-service/src/message/message.gateway.ts`:

```typescript
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, UseGuards } from '@nestjs/common';
import { MessageService } from './message.service';
import { WsJwtGuard } from './guards/ws-jwt.guard';
import { SendMessageDto } from './dto/send-message.dto';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/messages',
})
@Injectable()
export class MessageGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userConnections: Map<string, Set<string>> = new Map(); // userId -> Set of socketIds

  constructor(
    private readonly messageService: MessageService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      // Extract token from handshake
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        client.disconnect();
        return;
      }

      // Verify token and get user
      const user = await this.messageService.verifyToken(token);
      
      if (!user) {
        client.disconnect();
        return;
      }

      // Store user data in socket
      client.data.userId = user.id;
      client.data.user = user;

      // Track connection
      this.addUserConnection(user.id, client.id);

      // Join user to their personal room
      client.join(`user:${user.id}`);

      // Join all chat rooms user is part of
      const chatIds = await this.messageService.getUserChatIds(user.id);
      chatIds.forEach(chatId => {
        client.join(`chat:${chatId}`);
      });

      // Update presence to online
      await this.messageService.updatePresence(user.id, 'online', client.id);

      // Send queued messages for offline delivery
      await this.deliverQueuedMessages(user.id, client);

      console.log(`Client connected: ${client.id}, User: ${user.id}`);
    } catch (error) {
      console.error('Connection error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    
    if (userId) {
      this.removeUserConnection(userId, client.id);

      // If user has no more connections, mark as offline
      if (!this.isUserConnected(userId)) {
        await this.messageService.updatePresence(userId, 'offline', null);
      }

      console.log(`Client disconnected: ${client.id}, User: ${userId}`);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SendMessageDto,
  ) {
    const senderId = client.data.userId;

    try {
      // Validate message
      if (!data.chatId || !data.encryptedContent) {
        return {
          event: 'message_error',
          data: { error: 'Invalid message data', tempId: data.tempId },
        };
      }

      // Save message
      const message = await this.messageService.createMessage({
        ...data,
        senderId,
      });

      // Get chat participants
      const participants = await this.messageService.getChatParticipants(data.chatId);

      // Deliver to online recipients
      for (const participant of participants) {
        if (participant.userId === senderId) continue;

        if (this.isUserConnected(participant.userId)) {
          // User is online, deliver immediately
          this.server.to(`user:${participant.userId}`).emit('new_message', {
            message,
            chat: {
              id: data.chatId,
              type: participant.chatType,
            },
          });

          // Update message status to delivered
          await this.messageService.updateMessageStatus(message.id, 'delivered', participant.userId);
        } else {
          // User is offline, queue message
          await this.messageService.queueMessage(participant.userId, message);

          // Send push notification
          await this.messageService.sendPushNotification(participant.userId, {
            title: message.senderName || 'New Message',
            body: this.getMessagePreview(message),
            data: {
              chatId: data.chatId,
              messageId: message.id,
            },
          });
        }
      }

      // Confirm to sender
      client.emit('message_sent', {
        tempId: data.tempId,
        messageId: message.id,
        sentAt: message.createdAt,
      });

      return {
        event: 'message_sent',
        data: {
          tempId: data.tempId,
          messageId: message.id,
        },
      };
    } catch (error) {
      console.error('Error sending message:', error);
      return {
        event: 'message_error',
        data: { error: error.message, tempId: data.tempId },
      };
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing_start')
  async handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = client.data.userId;

    // Broadcast typing indicator to other chat members
    client.to(`chat:${data.chatId}`).emit('user_typing', {
      chatId: data.chatId,
      userId,
      userName: client.data.user.displayName,
    });

    // Set typing indicator in Redis with 5 second expiry
    await this.messageService.setTypingIndicator(data.chatId, userId, 5);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing_stop')
  async handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = client.data.userId;

    client.to(`chat:${data.chatId}`).emit('user_stopped_typing', {
      chatId: data.chatId,
      userId,
    });

    await this.messageService.removeTypingIndicator(data.chatId, userId);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageIds: string[]; chatId: string },
  ) {
    const userId = client.data.userId;

    try {
      // Update message status
      await this.messageService.markMessagesAsRead(data.messageIds, userId);

      // Get message senders
      const messages = await this.messageService.getMessagesByIds(data.messageIds);
      const senderIds = [...new Set(messages.map(m => m.senderId))];

      // Notify senders
      senderIds.forEach(senderId => {
        if (this.isUserConnected(senderId)) {
          this.server.to(`user:${senderId}`).emit('messages_read', {
            messageIds: data.messageIds,
            readBy: userId,
            readAt: new Date(),
          });
        }
      });

      // Clear unread count
      await this.messageService.clearUnreadCount(userId, data.chatId);

      return { event: 'marked_read', data: { success: true } };
    } catch (error) {
      console.error('Error marking messages as read:', error);
      return { event: 'mark_read_error', data: { error: error.message } };
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('join_chat')
  async handleJoinChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = client.data.userId;

    // Verify user is a member of this chat
    const isMember = await this.messageService.isUserChatMember(userId, data.chatId);

    if (isMember) {
      client.join(`chat:${data.chatId}`);
      return { event: 'joined_chat', data: { chatId: data.chatId } };
    }

    return { event: 'join_chat_error', data: { error: 'Not a member of this chat' } };
  }

  private addUserConnection(userId: string, socketId: string): void {
    if (!this.userConnections.has(userId)) {
      this.userConnections.set(userId, new Set());
    }
    this.userConnections.get(userId).add(socketId);
  }

  private removeUserConnection(userId: string, socketId: string): void {
    const connections = this.userConnections.get(userId);
    if (connections) {
      connections.delete(socketId);
      if (connections.size === 0) {
        this.userConnections.delete(userId);
      }
    }
  }

  private isUserConnected(userId: string): boolean {
    return this.userConnections.has(userId) && this.userConnections.get(userId).size > 0;
  }

  private async deliverQueuedMessages(userId: string, client: Socket): Promise<void> {
    const queuedMessages = await this.messageService.getQueuedMessages(userId);

    if (queuedMessages.length > 0) {
      client.emit('queued_messages', { messages: queuedMessages });

      // Clear queue
      await this.messageService.clearMessageQueue(userId);
    }
  }

  private getMessagePreview(message: any): string {
    switch (message.messageType) {
      case 'text':
        return message.content?.substring(0, 100) || 'New message';
      case 'image':
        return '📷 Photo';
      case 'video':
        return '🎥 Video';
      case 'audio':
        return '🎵 Audio';
      case 'voice':
        return '🎤 Voice message';
      case 'document':
        return '📄 Document';
      default:
        return 'New message';
    }
  }
}
```

### Continue with remaining services...

---

## 🎨 Frontend Implementation

### Step F1: Initialize React Application

```bash
cd ..
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install

# Install dependencies
npm install @reduxjs/toolkit react-redux
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
npm install socket.io-client
npm install simple-peer
npm install react-router-dom
npm install react-hook-form zod @hookform/resolvers
npm install dexie
npm install date-fns
npm install framer-motion
npm install lucide-react
npm install emoji-mart @emoji-mart/react @emoji-mart/data
```

### Step F2: Setup Redux Store

Create `frontend/src/store/store.ts`:

```typescript
import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import authReducer from '../features/auth/authSlice';
import chatReducer from '../features/chat/chatSlice';
import messageReducer from '../features/message/messageSlice';
import userReducer from '../features/user/userSlice';
import callReducer from '../features/call/callSlice';
import notificationReducer from '../features/notification/notificationSlice';
import socketMiddleware from './middleware/socketMiddleware';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    message: messageReducer,
    user: userReducer,
    call: callReducer,
    notification: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['socket/connected', 'socket/messageReceived'],
        ignoredPaths: ['socket.instance'],
      },
    }).concat(socketMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

---

## 🚀 Testing Strategy

### Backend Testing

```typescript
// Example test for MessageService
describe('MessageService', () => {
  let service: MessageService;
  let messageRepository: Repository<Message>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessageService,
        {
          provide: getRepositoryToken(Message),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<MessageService>(MessageService);
    messageRepository = module.get<Repository<Message>>(getRepositoryToken(Message));
  });

  it('should create a message', async () => {
    const createMessageDto = {
      chatId: 'chat-1',
      senderId: 'user-1',
      messageType: 'text',
      encryptedContent: 'encrypted-content',
    };

    const expectedMessage = {
      id: 'message-1',
      ...createMessageDto,
      status: 'sent',
      createdAt: new Date(),
    };

    jest.spyOn(messageRepository, 'save').mockResolvedValue(expectedMessage as any);

    const result = await service.createMessage(createMessageDto);

    expect(result).toEqual(expectedMessage);
    expect(messageRepository.save).toHaveBeenCalledWith(
      expect.objectContaining(createMessageDto),
    );
  });
});
```

---

## 📈 Monitoring and Logging

### Prometheus Metrics

```typescript
// metrics.service.ts
import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Gauge } from 'prom-client';

@Injectable()
export class MetricsService {
  private messagesSentCounter: Counter;
  private messageDeliveryDuration: Histogram;
  private activeConnections: Gauge;

  constructor() {
    this.messagesSentCounter = new Counter({
      name: 'messages_sent_total',
      help: 'Total number of messages sent',
      labelNames: ['message_type', 'chat_type'],
    });

    this.messageDeliveryDuration = new Histogram({
      name: 'message_delivery_duration_ms',
      help: 'Message delivery duration in milliseconds',
      buckets: [10, 50, 100, 200, 500, 1000, 2000, 5000],
    });

    this.activeConnections = new Gauge({
      name: 'active_websocket_connections',
      help: 'Number of active WebSocket connections',
    });
  }

  incrementMessagesSent(messageType: string, chatType: string) {
    this.messagesSentCounter.inc({ message_type: messageType, chat_type: chatType });
  }

  recordMessageDelivery(duration: number) {
    this.messageDeliveryDuration.observe(duration);
  }

  setActiveConnections(count: number) {
    this.activeConnections.set(count);
  }
}
```

---

## 🔒 Security Best Practices

1. **Never store private keys on the server**
2. **Implement rate limiting on all endpoints**
3. **Use HTTPS/WSS in production**
4. **Validate and sanitize all inputs**
5. **Implement CSRF protection**
6. **Use secure session management**
7. **Regular security audits**
8. **Implement proper CORS policies**
9. **Use environment variables for secrets**
10. **Implement request signing for API calls**

---

## 📝 Next Steps for Cursor AI

Follow this sequence:

1. **Setup infrastructure** (Docker Compose)
2. **Create common package** with shared utilities
3. **Build auth-service** with all authentication flows
4. **Build user-service** for profile management
5. **Build message-service** with WebSocket gateway
6. **Implement RabbitMQ integration** for async processing
7. **Build media-service** for file uploads
8. **Build call-service** for WebRTC
9. **Build notification-service** for push
10. **Build presence-service** for online status
11. **Build group-service** for group chats
12. **Build search-service** with Elasticsearch
13. **Create React frontend** with all components
14. **Implement E2E encryption** on client
15. **Add comprehensive testing**
16. **Setup CI/CD pipeline**
17. **Deploy to staging**
18. **Performance testing and optimization**
19. **Security audit**
20. **Production deployment**

---

## 🎯 Success Criteria

- [ ] User can register and login with phone verification
- [ ] User can send and receive real-time text messages
- [ ] Messages are end-to-end encrypted
- [ ] User can share images, videos, and documents
- [ ] User can make voice and video calls
- [ ] User can create and manage group chats
- [ ] Push notifications work on all platforms
- [ ] Message search is fast and accurate
- [ ] System handles 10,000+ concurrent users
- [ ] Message delivery is < 100ms
- [ ] 99.9% uptime
- [ ] All tests pass (unit, integration, e2e)
- [ ] Security audit passed
- [ ] Performance benchmarks met

---

## 📚 Additional Resources

- NestJS Documentation: https://docs.nestjs.com
- Socket.io Documentation: https://socket.io/docs
- WebRTC API: https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API
- PostgreSQL Documentation: https://www.postgresql.org/docs
- MongoDB Documentation: https://www.mongodb.com/docs
- RabbitMQ Documentation: https://www.rabbitmq.com/documentation.html
- Redis Documentation: https://redis.io/documentation

---

## ⚡ Performance Targets

- **Message Delivery**: < 100ms (95th percentile)
- **API Response Time**: < 200ms (95th percentile)
- **WebSocket Latency**: < 50ms
- **Database Query Time**: < 50ms
- **Media Upload Time**: < 2s for 10MB file
- **Concurrent Users**: 10,000+ per server
- **Messages Per Second**: 1,000+ per server
- **Database Connections**: Pooled to 100 max
- **Memory Usage**: < 2GB per service
- **CPU Usage**: < 70% under normal load

---

**END OF PROMPT - BEGIN IMPLEMENTATION**
