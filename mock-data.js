// GENERATED from data/mock-data.json by tools/stamp.py: do not edit. Edit the JSON, then run python3 tools/stamp.py.
// Fictional data for the mockup; no real patients. The data and its schema are described in data/README.md.
window.AURORA_MOCK = {
  "$schema": "./mock-data.schema.json",
  "about": "Fictional data for the AURORA clinician dashboard mockup (v3). No real patients. See data/README.md.",
  "timeline": {
    "day0": "2026-05-25",
    "today": "2026-08-12",
    "weeks": ["May 25", "Jun 1", "Jun 8", "Jun 15", "Jun 22", "Jun 29", "Jul 6", "Jul 13", "Jul 20", "Jul 27", "Aug 3", "Aug 10"],
    "phqWeeks": [1, 3, 5, 7, 9, 11]
  },
  "patients": [
    {
      "id": "osei",
      "name": "R. Osei",
      "first": "Ruth",
      "dx": "+ GAD",
      "expectedStatus": "safety",
      "tenure": 10,
      "visit": "Thu, Aug 13, 09:00",
      "visitDay": "Thursday",
      "visitRank": 1,
      "weeksIn": 11,
      "baseline": 14,
      "est": [14, 14, 15, 14, 15, 16, 17, 18, 18, 19, 20, 21],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [14, 14, 16, 17, 19, 20],
      "item9": [0, 0, 0, 1, 0, 0],
      "checkins": "10/12",
      "flagIcon": "shield",
      "flag": "Safety review: moderate risk",
      "flagNote": "today 09:40",
      "safety": {
        "head": "Moderate risk",
        "note": "Reviewed by the study team",
        "when": "Today 09:40",
        "ci": "2026-08-11"
      },
      "changes": [
        {
          "icon": "shield",
          "title": "Passive thoughts of death in Tuesday’s check-in",
          "src": "Study team review, today 09:40: moderate risk, no plan or intent mentioned; crisis contacts were shown during the check-in",
          "cls": "flag-safety",
          "link": "check-in",
          "ci": "2026-08-11"
        },
        {
          "icon": "briefcase",
          "title": "Worry about losing her job came up in 4 check-ins",
          "src": "From check-in conversations",
          "ai": true
        }
      ],
      "goals": [
        {
          "icon": "moon",
          "text": "Sleep without waking at 4 am",
          "status": "harder lately (last week)",
          "handoutStatus": "harder lately"
        }
      ]
    },
    {
      "id": "whitfield",
      "name": "J. Whitfield",
      "first": "James",
      "dx": "",
      "expectedStatus": "safety",
      "tenure": 14,
      "visit": "Fri, Aug 14, 15:30",
      "visitDay": "Friday",
      "visitRank": 4,
      "weeksIn": 11,
      "baseline": 16,
      "est": [16, 16, 17, 16, 17, 18, 19, 20, 22, 22, 24, 25],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [16, 16, 18, 20, 22, 24],
      "item9": [0, 0, 1, 1, 1, 2],
      "checkins": "11/12",
      "flagIcon": "clipboard-list",
      "flag": "PHQ-9 item 9 = 2",
      "flagNote": "not reviewed, Aug 10",
      "safety": {
        "head": "Item 9 = 2",
        "note": "Not reviewed by the study team",
        "when": "PHQ-9 on Mon, Aug 10",
        "ci": "2026-08-10"
      },
      "changes": [
        {
          "icon": "clipboard-list",
          "title": "Thoughts of being better off dead or of hurting himself, on more than half the days",
          "src": "PHQ-9 item 9 = 2 on Mon, Aug 10, not reviewed by the study team; above 0 at the last 4 PHQ-9s",
          "cls": "flag-safety"
        }
      ],
      "goals": [
        {
          "icon": "dumbbell",
          "text": "Keep going to the gym twice a week",
          "status": "not mentioned for 4 weeks",
          "handoutStatus": "not mentioned lately"
        }
      ]
    },
    {
      "id": "delgado",
      "name": "M. Delgado",
      "first": "Maria",
      "dx": "",
      "expectedStatus": "worse",
      "tenure": 2,
      "visit": "Thu, Aug 13, 14:00",
      "visitDay": "Thursday",
      "visitRank": 3,
      "weeksIn": 11,
      "baseline": 12,
      "est": [13, 12, 12, 11, 11, 12, 13, 15, 17, 18, 20, 21],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4],
      "phq": [12, 11, 11, 14, 17, 20],
      "item9": [0, 0, 0, 0, 0, 0],
      "checkins": "9/12",
      "drivers": {
        "sleep": [7.1, 7, 7.2, 7, 7.1, 6.9, 6.8, 6.6, 6.2, 5.9, 5.8, 5.6],
        "steps": [7.5, 7.8, 7.2, 7.6, 7.4, 7.7, 7.1, 6, 4.1, 3.5, 3.2, 3],
        "contact": [9, 8, 9, 10, 9, 9, 8, 8, 7, 7, 8, 7]
      },
      "flagIcon": "pill-bottle",
      "flag": "Reports stopping sertraline",
      "flagAi": true,
      "events": [
        {
          "icon": "pill-bottle",
          "week": 9.4,
          "label": "Reports stopping sertraline (AI)"
        }
      ],
      "changes": [
        {
          "icon": "pill-bottle",
          "title": "Reports stopping sertraline about 2 weeks ago",
          "src": "From a check-in conversation",
          "ai": true,
          "quote": "made me feel flat",
          "link": "check-in",
          "ci": "2026-07-30",
          "ciAt": "med"
        },
        {
          "icon": "moon",
          "title": "Sleep 40% more broken than usual for the last 3 nights",
          "src": "Phone sensors",
          "goal": "Sleep through the night"
        },
        {
          "icon": "footprints",
          "title": "Morning walks stopped 3 weeks ago",
          "src": "From check-ins",
          "ai": true,
          "goal": "Get back to morning walks with Ana"
        }
      ],
      "goals": [
        {
          "icon": "moon",
          "text": "Sleep through the night",
          "status": "harder lately (2 weeks ago)",
          "handoutStatus": "harder lately"
        },
        {
          "icon": "footprints",
          "text": "Get back to morning walks with Ana",
          "status": "on pause (3 weeks ago)",
          "handoutStatus": "on pause for now"
        },
        {
          "icon": "briefcase",
          "text": "Feel like myself at work again",
          "status": "some better days (last week)",
          "handoutStatus": "some better days"
        }
      ],
      "handout": ["Your questionnaire scores have gone up over the last few weeks compared with the month before, especially on the questions about sleep and energy."]
    },
    {
      "id": "fernandez",
      "name": "A. Fernández",
      "first": "Alejandro",
      "dx": "+ GAD",
      "expectedStatus": "worse",
      "tenure": 6,
      "lang": "es",
      "visit": "Mon, Aug 17, 13:00",
      "visitDay": "Monday",
      "visitRank": 5,
      "weeksIn": 11,
      "baseline": 11,
      "est": [10, 11, 11, 11, 12, 12, 13, 14, 15, 15, 16, 17],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [11, 11, 12, 14, 15, 16],
      "item9": [0, 0, 0, 0, 0, 0],
      "checkins": "10/12",
      "flagIcon": "pill-bottle",
      "flag": "Rising since medication change",
      "flagAi": true,
      "events": [
        {
          "icon": "pill-bottle",
          "week": 7,
          "label": "Medication change (AI)"
        }
      ],
      "changes": [
        {
          "icon": "pill-bottle",
          "title": "Severity rising since a medication change 5 weeks ago",
          "src": "Reported in check-ins",
          "ai": true
        }
      ],
      "goals": []
    },
    {
      "id": "nguyen",
      "name": "T. Nguyen",
      "first": "Thanh",
      "dx": "",
      "expectedStatus": "worse",
      "tenure": 9,
      "visit": "Wed, Aug 19, 10:30",
      "visitDay": "Wednesday",
      "visitRank": 7,
      "weeksIn": 11,
      "baseline": 13,
      "est": [12, 13, 13, 13, 14, 15, 15, 16, 17, 17, 18, 19],
      "unc": [4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5],
      "phq": [13, 13, 15, null, 17, null],
      "item9": [0, 0, 0, null, 0, null],
      "checkins": "6/12",
      "ciPattern": "111101100000",
      "flagIcon": "message-square",
      "flag": "Few check-ins",
      "drivers": {
        "sleep": [6.9, 7, 6.8, 7, 6.9, 6.8, 6.9, 6.7, 6.8, 6.6, 6.7, 6.5],
        "steps": [6.2, 6, 6.3, 6.1, 5.9, 6, 5.8, 5.9, 5.7, 5.8, 5.6, 5.7],
        "contact": [9, 9, 10, 9, 8, 8, 7, 7, 6, 6, 5, 5]
      },
      "changes": [
        {
          "icon": "message-square",
          "title": "Fewer check-ins: 6 of 12 in the last 14 days",
          "src": "Check-in log: the AI severity estimate is less certain, and the last PHQ-9 was missed"
        }
      ],
      "goals": []
    },
    {
      "id": "mensah",
      "name": "K. Mensah",
      "first": "Kwame",
      "dx": "",
      "expectedStatus": "worse",
      "tenure": 20,
      "visit": "Not scheduled",
      "visitDay": "",
      "visitRank": null,
      "weeksIn": 11,
      "baseline": 10,
      "est": [10, 10, 9, 10, 10, 11, 11, 12, 13, 14, 15, 16],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [10, 10, 11, 12, 14, 15],
      "item9": [0, 0, 0, 0, 0, 0],
      "checkins": "11/12",
      "drivers": {
        "sleep": [7.2, 7.3, 7.1, 7.2, 7, 7.2, 7.1, 6.9, 6.8, 6.5, 6, 5.7],
        "steps": [5.1, 5.3, 5, 5.2, 5.1, 4.9, 5, 4.8, 4.9, 4.7, 4.6, 4.5],
        "contact": [6, 6, 7, 6, 6, 6, 5, 6, 5, 5, 5, 5]
      },
      "flagIcon": "moon",
      "flag": "Broken sleep, 3 nights",
      "changes": [
        {
          "icon": "moon",
          "title": "Sleep more broken than usual for 3 nights",
          "src": "Phone sensors"
        },
        {
          "icon": "calendar",
          "title": "No visit scheduled",
          "src": "Last visit 5 weeks ago"
        }
      ],
      "goals": []
    },
    {
      "id": "santoso",
      "name": "P. Santoso",
      "first": "Putri",
      "dx": "",
      "expectedStatus": "nodata",
      "tenure": 5,
      "visit": "Not scheduled",
      "visitDay": "",
      "visitRank": null,
      "weeksIn": 3,
      "baseline": null,
      "est": null,
      "unc": null,
      "phq": [null, null, null, null, 11, null],
      "item9": [null, null, null, null, 0, null],
      "checkins": "2/12",
      "ciPattern": "110000000000",
      "flagIcon": "message-square",
      "flag": "No AI severity estimate yet",
      "changes": [
        {
          "icon": "message-square",
          "title": "Only 2 of 12 check-ins in the last 14 days",
          "src": "Check-in log: no AI severity estimate until there are more check-ins"
        }
      ],
      "goals": []
    },
    {
      "id": "kaur",
      "name": "S. Kaur",
      "first": "Simran",
      "dx": "",
      "expectedStatus": "stable",
      "tenure": 4,
      "visit": "Thu, Aug 13, 11:15",
      "visitDay": "Thursday",
      "visitRank": 2,
      "weeksIn": 11,
      "baseline": 14,
      "est": [14, 14, 13, 12, 11, 10, 9, 9, 8, 8, 7, 7],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [14, 12, 10, 9, 8, 7],
      "item9": [0, 0, 0, 0, 0, 0],
      "checkins": "12/12",
      "drivers": {
        "sleep": [6.2, 6.1, 6.3, 6.4, 6.6, 6.8, 6.9, 7.0, 7.1, 7.0, 7.1, 7.2],
        "steps": [5.4, 5.6, 5.5, 5.7, 5.9, 6.1, 6.0, 6.2, 4.3, 4.0, 3.8, 3.7],
        "contact": [5, 5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9]
      },
      "flag": "",
      "changes": [],
      "goals": [
        {
          "icon": "briefcase",
          "text": "Back to full days at work",
          "status": "some better days (last week)",
          "handoutStatus": "some better days"
        }
      ]
    },
    {
      "id": "brooks",
      "name": "L. Brooks",
      "first": "Lena",
      "dx": "",
      "expectedStatus": "stable",
      "tenure": 30,
      "visit": "Tue, Aug 18, 16:15",
      "visitDay": "Tuesday",
      "visitRank": 6,
      "weeksIn": 11,
      "baseline": 8,
      "est": [8, 8, 7, 7, 8, 7, 6, 7, 6, 6, 7, 7],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [8, 7, 7, 7, 6, 7],
      "item9": [0, 0, 0, 0, 0, 0],
      "checkins": "11/12",
      "flag": "",
      "changes": [],
      "goals": []
    },
    {
      "id": "ortiz",
      "name": "D. Ortiz",
      "first": "Diego",
      "dx": "",
      "expectedStatus": "notimp",
      "tenure": 18,
      "visit": "Fri, Aug 21, 09:30",
      "visitDay": "Friday",
      "visitRank": 8,
      "weeksIn": 11,
      "baseline": 12,
      "est": [12, 12, 11, 12, 12, 11, 12, 11, 12, 11, 11, 11],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [12, 12, 12, 11, 11, 11],
      "item9": [0, 0, 0, 0, 0, 0],
      "checkins": "12/12",
      "drivers": {
        "sleep": [6.1, 6, 6.2, 6.1, 6, 6.1, 6.2, 6, 6.1, 6, 6.1, 6],
        "steps": [3.2, 3.1, 3.3, 3.2, 3, 3.1, 3.2, 3.1, 3, 3.2, 3.1, 3.1],
        "contact": [3, 3, 4, 3, 3, 3, 3, 4, 3, 3, 3, 3]
      },
      "flag": "",
      "changes": [
        {
          "icon": "clipboard-list",
          "title": "Symptoms steady around 11 for 12 weeks",
          "src": "AI severity estimate and PHQ-9 agree, 21 months in care"
        }
      ],
      "goals": []
    },
    {
      "id": "haddad",
      "name": "R. Haddad",
      "first": "Rana",
      "dx": "",
      "expectedStatus": "notimp",
      "tenure": 0.5,
      "visit": "Mon, Aug 17, 09:30",
      "visitDay": "Monday",
      "visitRank": 4.5,
      "weeksIn": 8,
      "baseline": 18,
      "est": [null, null, null, 18, 18, 17, 18, 17, 17, 18, 18, 17],
      "unc": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      "phq": [null, 18, 17, 18, 17, 17],
      "item9": [null, 0, 0, 0, 0, 0],
      "checkins": "11/12",
      "drivers": {
        "sleep": [null, null, null, 6.4, 6.5, 6.3, 6.4, 6.4, 6.3, 6.5, 6.4, 6.3],
        "steps": [null, null, null, 4.1, 4, 4.2, 3.9, 4, 4.1, 3.9, 4, 4],
        "contact": [null, null, null, 5, 5, 6, 5, 5, 5, 4, 5, 5]
      },
      "flag": "",
      "changes": [
        {
          "icon": "clipboard-list",
          "title": "Little change since starting care 2 months ago",
          "src": "AI severity estimate and PHQ-9: above the expected range for the first 3 months of care"
        }
      ],
      "goals": [
        {
          "icon": "briefcase",
          "text": "Get through a full week at work",
          "status": "no change yet",
          "handoutStatus": "no change yet"
        }
      ]
    },
    {
      "id": "novak",
      "name": "B. Novak",
      "first": "Bojan",
      "dx": "",
      "expectedStatus": "notimp",
      "tenure": 9,
      "visit": "Wed, Aug 19, 15:00",
      "visitDay": "Wednesday",
      "visitRank": 7.5,
      "weeksIn": 6,
      "baseline": null,
      "est": null,
      "unc": null,
      "phq": [null, null, 15, 14, 16, 15],
      "item9": [null, null, 0, 0, 0, 0],
      "checkins": "2/12",
      "ciPattern": "100000000010",
      "flag": "",
      "changes": [
        {
          "icon": "message-square",
          "title": "Only 2 of 12 check-ins in the last 14 days",
          "src": "Check-in log: no AI severity estimate, so in this trial the trend is judged from the PHQ-9"
        }
      ],
      "goals": []
    }
  ],
  "phqItemWeights": {
    "delgado": [2, 3, 4, 3, 1, 1, 3, 1],
    "osei": [2, 4, 2, 2, 1, 4, 2, 1],
    "whitfield": [2, 4, 3, 2, 2, 2, 2, 1],
    "fernandez": [2, 3, 2, 2, 3, 2, 1, 1],
    "nguyen": [3, 2, 2, 3, 1, 2, 2, 2]
  },
  "clinicianNotes": {
    "osei": [
      {
        "date": "Aug 5",
        "text": "Work stress up since the reorganization. Agreed to try a wind-down routine for the 4 am waking."
      }
    ],
    "delgado": [
      {
        "date": "Jul 27",
        "text": "Stopped sertraline about two weeks ago because of side effects. Will raise it with the prescriber; check mood and sleep next session."
      }
    ]
  },
  "site": {
    "name": "Site 03",
    "pi": "Dr. L. Ramos",
    "consultDue": "September 30",
    "langs": ["en", "es"],
    "clinicians": [
      {
        "name": "Dr. E. Okafor",
        "dash": true,
        "weeks": 14,
        "patients": 12,
        "sessions": 3.4,
        "discussions": 9,
        "flagsWaiting": 0
      },
      {
        "name": "Dr. J. Lindqvist",
        "dash": true,
        "weeks": 9,
        "patients": 6,
        "sessions": 0.8,
        "discussions": 2,
        "flagsWaiting": 2
      },
      {
        "name": "Dr. S. Adeyemi",
        "dash": false,
        "weeks": 7,
        "patients": 4
      },
      {
        "name": "Dr. K. Morales",
        "dash": false,
        "weeks": 4,
        "patients": 0
      }
    ]
  },
  "checkinExamples": [
    {
      "pid": "delgado",
      "day": "2026-08-10",
      "label": "Worsening"
    },
    {
      "pid": "osei",
      "day": "2026-08-11",
      "label": "Safety review"
    },
    {
      "pid": "fernandez",
      "day": "2026-08-12",
      "label": "Awaiting review"
    },
    {
      "pid": "whitfield",
      "day": "2026-08-10",
      "label": "Item 9"
    },
    {
      "pid": "fernandez",
      "day": "2026-08-11",
      "label": "Spanish"
    },
    {
      "pid": "haddad",
      "day": "2026-08-11",
      "label": "Routine"
    },
    {
      "pid": "nguyen",
      "day": "2026-08-06",
      "label": "Too short"
    }
  ],
  "checkins": {
    "delgado:2026-07-30": {
      "time": "19:05",
      "min": 5,
      "face": 0.9,
      "est": 18,
      "topics": [
        {
          "icon": "pill-bottle",
          "text": "Stopped sertraline a few days ago",
          "isNew": true,
          "quote": "it made me feel flat",
          "at": "med"
        },
        {
          "icon": "footprints",
          "text": "No morning walk this week",
          "isNew": true,
          "quote": "I didn’t have the energy",
          "at": "walk"
        },
        {
          "icon": "moon",
          "text": "Sleep mostly fine; a couple of early mornings",
          "at": "sleep"
        }
      ],
      "symptoms": ["Energy", "Interest"],
      "lines": [
        ["a", "How have things been with your medication?"],
        ["p", "I stopped the sertraline a few days ago. It made me feel flat, like nothing mattered.", "med"],
        ["a", "Thank you for telling me. Have you been out walking with Ana?"],
        ["p", "Not this week. I didn’t have the energy.", "walk"],
        ["a", "How has your sleep been?"],
        ["p", "Mostly fine. A couple of early mornings.", "sleep"]
      ]
    },
    "delgado:2026-08-10": {
      "time": "19:42",
      "min": 4,
      "face": 0.86,
      "est": 23,
      "topics": [
        {
          "icon": "moon",
          "text": "Waking at 4 am most nights",
          "isNew": true,
          "quote": "I just lie there going over things",
          "at": "sleep"
        },
        {
          "icon": "briefcase",
          "text": "Missed two days of work last week",
          "isNew": true,
          "quote": "I couldn’t face it",
          "at": "work"
        },
        {
          "icon": "pill-bottle",
          "text": "Still off sertraline; plans to raise it at Thursday’s visit",
          "quote": "I’ll bring it up on Thursday",
          "at": "med"
        },
        {
          "icon": "footprints",
          "text": "No morning walks for three weeks"
        }
      ],
      "symptoms": ["Sleep", "Energy", "Interest"],
      "lines": [
        ["a", "Last time, you said the mornings were hard. How has this week been?"],
        ["p", "Worse, honestly. I’m waking at four most nights, and I just lie there going over things.", "sleep"],
        ["a", "That sounds exhausting. How has work been?"],
        ["p", "I missed Tuesday and Wednesday. I couldn’t face it.", "work"],
        ["a", "Have you been able to talk to anyone about stopping the medication?"],
        ["p", "Not yet. I’ll bring it up on Thursday.", "med"]
      ]
    },
    "osei:2026-08-11": {
      "time": "21:15",
      "min": 6,
      "face": 0.92,
      "est": 22,
      "safety": {
        "kind": "reviewed",
        "level": "moderate risk",
        "at": [79, "09:40"],
        "detail": "passive thoughts of death; no plan or intent mentioned.",
        "quote": "some nights I think it would be easier not to wake up",
        "passage": "risk"
      },
      "topics": [
        {
          "icon": "briefcase",
          "text": "Layoffs announced at work on Monday",
          "isNew": true,
          "life": true,
          "quote": "I keep waiting for the email",
          "at": "work"
        },
        {
          "icon": "moon",
          "text": "Up at 4 am most nights, thinking about work",
          "at": "sleep"
        },
        {
          "icon": "users",
          "text": "Talks with a sister most evenings",
          "quote": "she keeps me going",
          "at": "sister"
        }
      ],
      "symptoms": ["Mood", "Sleep", "Self‑worth"],
      "sensing": {
        "sleep": 5.6,
        "steps": 5.9,
        "contact": 9
      },
      "lines": [
        ["a", "How have the nights been since we last talked?"],
        ["p", "Bad. I’m up at four most nights, just thinking about work.", "sleep"],
        ["a", "What’s been happening at work?"],
        ["p", "They announced layoffs on Monday. I keep waiting for the email.", "work"],
        ["a", "That’s a lot to carry. What goes through your mind at four in the morning?"],
        ["p", "Mostly that. And some nights I think it would be easier not to wake up. Not that I’d do anything.", "risk"],
        ["a", "Thank you for telling me. Is there someone you can talk to when it gets like that?"],
        ["p", "My sister. We talk most evenings. She keeps me going.", "sister"],
        ["a", "I’m glad you have her. I’m going to show you some numbers you can call at any time, day or night."]
      ]
    },
    "fernandez:2026-08-11": {
      "time": "07:10",
      "min": 4,
      "face": 0.81,
      "est": 17,
      "lang": "Spanish",
      "topics": [
        {
          "icon": "pill-bottle",
          "text": "Unsure the higher dose is helping",
          "quote": "no sé si me está ayudando",
          "tr": "I don’t know if it’s helping me",
          "at": "med"
        },
        {
          "icon": "moon",
          "text": "Sleeping badly before morning shifts",
          "at": "sleep"
        },
        {
          "icon": "users",
          "text": "A daughter’s birthday on Saturday was a good day",
          "quote": "fue un buen día",
          "tr": "it was a good day",
          "at": "family"
        }
      ],
      "symptoms": ["Sleep", "Concentration"],
      "sensing": {
        "sleep": 6,
        "steps": 6.4,
        "contact": 8
      },
      "lines": [
        ["a", "¿Cómo te has sentido con la dosis nueva?", null, "How have you been feeling on the new dose?"],
        ["p", "No sé si me está ayudando. Sigo igual, o peor.", "med", "I don’t know if it’s helping me. I’m the same, or worse."],
        ["a", "¿Y cómo has dormido?", null, "And how have you been sleeping?"],
        ["p", "Mal, sobre todo antes de los turnos de mañana.", "sleep", "Badly, especially before morning shifts."],
        ["a", "¿Pasó algo bueno esta semana?", null, "Did anything good happen this week?"],
        ["p", "El cumpleaños de mi hija, el sábado. Fue un buen día.", "family", "My daughter’s birthday, on Saturday. It was a good day."]
      ]
    },
    "fernandez:2026-08-12": {
      "time": "12:20",
      "min": 5,
      "face": 0.88,
      "est": 18,
      "lang": "Spanish",
      "safety": {
        "kind": "pending"
      }
    },
    "whitfield:2026-08-10": {
      "time": "08:30",
      "min": 4,
      "face": 0.4,
      "est": 26,
      "topics": [
        {
          "icon": "users",
          "text": "Separated in July; moved into a new apartment on Saturday",
          "isNew": true,
          "life": true,
          "quote": "the place is so quiet",
          "at": "move"
        },
        {
          "icon": "dumbbell",
          "text": "Hasn’t been to the gym since the move",
          "at": "gym"
        },
        {
          "icon": "moon",
          "text": "Sleeping late; hard to get up for work",
          "at": "sleep"
        }
      ],
      "symptoms": ["Mood", "Interest", "Self‑worth"],
      "sensing": {
        "sleep": 8.4,
        "steps": 3.4,
        "contact": 3
      },
      "lines": [
        ["a", "How has the week been?"],
        ["p", "I moved into the new apartment on Saturday. We separated in July. The place is so quiet.", "move"],
        ["a", "That’s a big change. Have you kept up with the gym?"],
        ["p", "No. Not since the move.", "gym"],
        ["a", "How have you been sleeping?"],
        ["p", "Late. It’s hard to get up for work.", "sleep"]
      ]
    },
    "haddad:2026-08-11": {
      "time": "18:50",
      "min": 5,
      "face": 0.9,
      "est": 17,
      "topics": [
        {
          "icon": "briefcase",
          "text": "Got through four days at work",
          "quote": "Friday was a struggle",
          "at": "work"
        },
        {
          "icon": "moon",
          "text": "Sleep about the same",
          "at": "sleep"
        }
      ],
      "symptoms": [],
      "lines": [
        ["a", "How did the week go at work?"],
        ["p", "I got through four days. Friday was a struggle.", "work"],
        ["a", "And how has your sleep been?"],
        ["p", "About the same. Not great, not worse.", "sleep"]
      ]
    },
    "nguyen:2026-08-06": {
      "time": "22:05",
      "min": 1,
      "face": 0.7,
      "est": null,
      "short": true,
      "topics": [
        {
          "icon": "message-square",
          "text": "Ended after a minute",
          "quote": "Not now, sorry. Bad time.",
          "at": "end"
        }
      ],
      "lines": [
        ["a", "Hi Thanh. How are you doing today?"],
        ["p", "Not now, sorry. Bad time.", "end"],
        ["a", "That’s fine. We can talk next time."]
      ]
    }
  }
};
