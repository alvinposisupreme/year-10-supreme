# Timetable JSON Format Guide

## Your Current Structure

You're using a smart three-part system:
1. **Class-specific periods** - Unique to each class
2. **Shared periods** - Multiple classes take together
3. **Global periods** - ALL classes take together (like breaks, assemblies, sports)

## Structure Overview

```json
{
  "10A": {
    "Monday": [ /* class-specific periods */ ]
  },
  "10B": {
    "Monday": [ /* class-specific periods */ ]
  },
  "shared": {
    "Monday": [ /* periods shared across specific classes */ ]
  },
  "global": [ /* periods that appear EVERY day for ALL classes */ ]
}
```

## Period Format

### Class-Specific Period (Single Subject)
```json
{
  "period": 3,
  "subject": "ICT",
  "type": "core"
}
```

### Class-Specific Period (Double Period)
```json
{
  "periods": [5, 6],
  "subject": "Chemistry",
  "type": "core"
}
```

### Shared Elective Period
```json
{
  "periods": [1, 2],
  "subjects": ["Geography", "Literature"],
  "classes": ["10A", "10C"],
  "type": "elective"
}
```
This shows Geography/Literature during Periods 1-2 for students in 10A or 10C.

### Shared Math Choice
```json
{
  "periods": [7, 8],
  "subjects": ["Further Mathematics", "Foundation Mathematics"],
  "classes": ["10A", "10C"],
  "type": "math"
}
```

### Shared Language Choice (All Classes)
```json
{
  "period": 10,
  "subjects": ["French", "Yoruba", "Igbo"],
  "classes": ["10A", "10B", "10C", "10D"],
  "type": "elective"
}
```

### Global Period (Applies to ALL Classes, EVERY Day)
```json
{
  "period": "break1",
  "subject": "Tuckshop",
  "type": "free"
}
```
Place this in the `"global"` array (NOT inside a day). It will automatically appear for all classes on all days. Perfect for breaks, lunch periods that are the same every day.

## Type Options
- `"core"` - Blue color, required subjects (Math, English, etc.)
- `"elective"` - Purple color, choose one option (Geo/Lit/Languages)
- `"math"` - Orange color, Further Math or Foundation Math
- `"stem"` - Green color, STEM subjects
- `"break"` - Gray color, breaks/free periods

## Period Timings (Automatic)
The website automatically shows these times:

| Period | Start    | End      |
|--------|----------|----------|
| 1      | 8:05 AM  | 8:45 AM  |
| 2      | 8:45 AM  | 9:25 AM  |
| 3      | 9:25 AM  | 10:05 AM |
| 4      | 10:05 AM | 10:45 AM |
| **Break** | 10:45 AM | 11:10 AM |
| 5      | 11:10 AM | 11:50 AM |
| 6      | 11:50 AM | 12:30 PM |
| 7      | 12:30 PM | 1:10 PM  |
| 8      | 1:10 PM  | 1:50 PM  |
| 9      | 1:50 PM  | 2:30 PM  |
| **Lunch** | 2:30 PM  | 2:55 PM  |
| 10     | 2:55 PM  | 3:35 PM  |

## Optional Fields
- `"teacher": "Mr. Ojo"` - Teacher name
- `"room": "Lab 1"` - Room number/name

## Complete Example

```json
{
  "10A": {
    "Monday": [
      {
        "period": 3,
        "subject": "ICT",
        "type": "core"
      },
      {
        "period": 4,
        "subject": "Math",
        "type": "core",
        "teacher": "Mrs. Johnson"
      },
      {
        "periods": [5, 6],
        "subject": "Chemistry",
        "type": "core"
      },
      {
        "period": 9,
        "subject": "Stem",
        "type": "stem"
      }
    ],
    "Tuesday": [],
    "Wednesday": [],
    "Thursday": [],
    "Friday": []
  },
  "10B": {
    "Monday": [],
    "Tuesday": [],
    "Wednesday": [],
    "Thursday": [],
    "Friday": []
  },
  "shared": {
    "Monday": [
      {
        "periods": [1, 2],
        "subjects": ["Geography", "Literature"],
        "classes": ["10A", "10C"],
        "type": "elective"
      },
      {
        "periods": [7, 8],
        "subjects": ["Further Mathematics", "Foundation Mathematics"],
        "classes": ["10A", "10C"],
        "type": "math"
      },
      {
        "period": 10,
        "subjects": ["French", "Yoruba", "Igbo"],
        "classes": ["10A", "10B", "10C", "10D"],
        "type": "elective"
      }
    ]
  }
}
```

## How It Works

When you select **10A** on **Monday**, the website shows:
1. All periods from `"10A" -> "Monday"`
2. All periods from `"shared" -> "Monday"` where `"classes"` includes `"10A"`
3. Sorted by period number
4. Shows which classes share each period

This makes it easy to:
- Add class-specific subjects
- Define shared elective/choice periods once
- See which other classes you're with during shared periods
