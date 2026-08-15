# Architecture Guidelines

This project uses a Clean Architecture with a layered domain-driven layout to separate concerns between HTTP/Routing, Business Logic, and Database access.

## Folder Structure

```
lib/
├── supabase/        # Database Clients (Client, Server, Admin)
├── services/        # Business Logic / Rules (Services)
├── repositories/    # Data Access / Query definitions (Repositories)
├── validations/     # Input & Schema parsing validations (Zod/Custom)
├── midtrans/        # Midtrans API Integrations
├── utils/           # Shared stateless helper functions
└── types/           # Domain and database types
```

## Layers

1. **Routing Layer (`app/`)**: Handles Next.js pages, API routes, and Server Actions. Keeps routers slim; they should only parse inputs, call a service, and return a response.
2. **Service Layer (`lib/services/`)**: The core domain layer. Coordinates multiple repositories, applies business validations, and controls side-effects (e.g., calling Midtrans Snap).
3. **Repository Layer (`lib/repositories/`)**: Interfaces directly with Supabase. No business rules should exist here.
4. **Validation Layer (`lib/validations/`)**: Validates payloads on ingress.
