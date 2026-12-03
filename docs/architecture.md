# Church Connect Architecture

## Frontend

The frontend is feature-oriented and uses public and administration layouts. React Router protects future admin areas; actual authorization must remain enforced by the backend.

## Backend

The Go API follows a modular organization:

- `config` loads environment settings.
- `database` owns PostgreSQL connection setup.
- `models` defines domain data structures.
- `handlers` translates HTTP requests and responses.
- `services` will contain business logic.
- `repositories` will contain PostgreSQL operations.
- `middleware` will validate authentication and roles.
- `routes` registers REST endpoints.

## Authorization

A super administrator may access all branches. A branch administrator is assigned a `branch_id` and must be checked against that scope for every mutation and query. Frontend route protection is supplementary only.

## Facebook publishing

Facebook credentials belong in backend environment variables or encrypted database settings. Sermon creation must complete independently of publication. Publication should use a status record and eventual background worker.
