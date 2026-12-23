# Admin page for projects

**Why:** add, edit and delete portfolio projects without the Firebase console, safely.

## Behaviour
- Page at `/admin`. No link to it anywhere on the site.
- Unlock with one key: the password of a single Firebase Auth user. The key is never in the code or `.env`.
- Signed in: project list, add/edit form, delete with confirmation, sign out. Sign-in ends when the tab session ends.
- Fields, all required: `title`, `description`, `uri`, `cover` (strings), `tech` (string array, typed comma-separated).
- Errors (wrong key, failed load/save/delete) are shown on the page. A failed save keeps what was typed.

**Non-goals:** image upload, multiple admins, password reset, project ordering.

## Approaches
| Option | Trade-off |
|---|---|
| **A. Key = Firebase Auth password (chosen)** | Real protection. One-time console setup. |
| B. Google sign-in | Real protection, but no key to type. |
| C. Key in `.env` | Key ships in the public JS. No protection. Rejected. |

## Firestore rules (publish in the console)
The current rules allow anyone to read and write everything, including contact messages.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /MyProjects/{id} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == 'PASTE_ADMIN_UID';
    }
    match /MyRequestData/{id} {
      allow create: if request.resource.data.keys().hasOnly(['name', 'email', 'description'])
        && request.resource.data.keys().hasAll(['name', 'email', 'description'])
        && request.resource.data.name is string && request.resource.data.name.size() <= 200
        && request.resource.data.email is string && request.resource.data.email.size() <= 320
        && request.resource.data.description is string && request.resource.data.description.size() <= 10000;
    }
  }
}
```

Anything not listed is denied. The Firebase console still has full access.

## Console setup
1. Authentication → Sign-in method → enable Email/Password.
2. Authentication → Users → Add user: `admin@portfolio.local`, password = a long random key.
3. Copy that user's UID into the rules above and publish.
