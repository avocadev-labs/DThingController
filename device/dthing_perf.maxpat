{
 "patcher": {
  "fileversion": 1,
  "appversion": {
   "major": 9,
   "minor": 1,
   "revision": 5,
   "architecture": "x64",
   "modernui": 1
  },
  "classnamespace": "box",
  "rect": [
   120.0,
   120.0,
   560.0,
   280.0
  ],
  "openinpresentation": 1,
  "default_fontsize": 10.0,
  "default_fontname": "Arial",
  "toolbarvisible": 0,
  "statusbarvisible": 0,
  "enablehscroll": 0,
  "enablevscroll": 0,
  "boxes": [
   {
    "box": {
     "id": "perf-1",
     "maxclass": "inlet",
     "patching_rect": [
      20,
      320,
      30,
      30
     ],
     "numinlets": 0,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "comment": "pcontrol (open/close)"
    }
   },
   {
    "box": {
     "id": "perf-2",
     "maxclass": "inlet",
     "patching_rect": [
      200,
      320,
      30,
      30
     ],
     "numinlets": 0,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "comment": "state from the panel"
    }
   },
   {
    "box": {
     "id": "perf-3",
     "maxclass": "newobj",
     "patching_rect": [
      200,
      360,
      90,
      22
     ],
     "text": "route prepare",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "perf-4",
     "maxclass": "message",
     "patching_rect": [
      20,
      400,
      300,
      22
     ],
     "text": "window flags float, window flags nogrow, window exec",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "perf-5",
     "maxclass": "newobj",
     "patching_rect": [
      20,
      440,
      80,
      22
     ],
     "text": "thispatcher",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "save": [
      "#N",
      "thispatcher",
      ";",
      "#Q",
      "end",
      ";"
     ]
    }
   },
   {
    "box": {
     "id": "perf-6",
     "maxclass": "jsui",
     "patching_rect": [
      0,
      0,
      560,
      280
     ],
     "filename": "dthing_perf.js",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "border": 0,
     "presentation": 1,
     "presentation_rect": [
      0,
      0,
      560,
      280
     ]
    }
   },
   {
    "box": {
     "id": "perf-7",
     "maxclass": "outlet",
     "patching_rect": [
      200,
      480,
      30,
      30
     ],
     "numinlets": 1,
     "numoutlets": 0,
     "comment": "close"
    }
   }
  ],
  "lines": [
   {
    "patchline": {
     "source": [
      "perf-2",
      0
     ],
     "destination": [
      "perf-3",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "perf-3",
      0
     ],
     "destination": [
      "perf-4",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "perf-4",
      0
     ],
     "destination": [
      "perf-5",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "perf-3",
      1
     ],
     "destination": [
      "perf-6",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "perf-6",
      0
     ],
     "destination": [
      "perf-7",
      0
     ]
    }
   }
  ],
  "dependency_cache": [],
  "autosave": 0
 }
}