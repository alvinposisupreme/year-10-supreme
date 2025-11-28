# Local Storage Guide

## How Settings Are Saved

Your preferences are saved using **localStorage** in your browser. This means:

✅ **Settings persist after closing the browser**
✅ **No internet required**
✅ **Instant loading**
✅ **Privacy-friendly** (stored only on your device)

## What Gets Saved

### Course Settings
- Your class (10A, 10B, 10C, or 10D)
- Your stream (Science, Commerce, or Arts)
- Permission to view other classes

### Subject Choices
- Trade selection
- Math selection (Further/Foundation)
- Vocational selection
- Elective selection (Geo/Lit/Languages)

### Display Preferences
- Compact mode on/off
- Show completed assignments on/off

## How to Use

1. **Change Settings**: Go to Settings page and modify your preferences
2. **Click "Save Preferences"**: Your choices are saved immediately
3. **Automatic Loading**: Next time you visit, your settings load automatically
4. **Reset**: Click "Reset to Defaults" to restore original settings

## Technical Details

**Storage Key**: `year10supreme_preferences`

**Storage Location**: Browser localStorage (separate for each browser)

**Storage Format**: JSON

**Example stored data**:
```json
{
  "course": {
    "class": "10B",
    "stream": "Science",
    "viewOtherClasses": false
  },
  "subjects": {
    "trade": "Data Processing",
    "math": "Further Mathematics",
    "vocational": "Technical Drawing",
    "elective": "Geography"
  },
  "display": {
    "compactMode": false,
    "showCompletedAssignments": true
  }
}
```

## Using Preferences in Code

Import the utilities:
```javascript
import { getUserClass, getUserSubjects, getPreferences } from '../utils/preferences'
```

Get user's class:
```javascript
const userClass = getUserClass() // Returns '10B'
```

Get all preferences:
```javascript
const prefs = getPreferences()
console.log(prefs.course.class) // '10B'
console.log(prefs.subjects.math) // 'Further Mathematics'
```

## Clearing Settings

### Method 1: Use Reset Button
Click "Reset to Defaults" in Settings page

### Method 2: Browser DevTools
1. Open DevTools (F12)
2. Go to Application tab
3. Click "Local Storage" → Your domain
4. Find `year10supreme_preferences` and delete it

### Method 3: Clear Browser Data
Settings → Privacy → Clear browsing data → Cookies and site data

## Future: Login System

When the login system is added:
- Settings will sync across devices
- Backed up to server
- Shared preferences with classmates
- More collaboration features

For now, localStorage is perfect for personal use! 💾
