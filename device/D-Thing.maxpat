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
   80.0,
   80.0,
   1700.0,
   800.0
  ],
  "openrect": [
   0.0,
   0.0,
   540.0,
   169.0
  ],
  "bglocked": 0,
  "openinpresentation": 1,
  "default_fontsize": 10.0,
  "default_fontface": 0,
  "default_fontname": "Arial",
  "gridonopen": 1,
  "gridsize": [
   15.0,
   15.0
  ],
  "gridsnaponopen": 1,
  "objectsnaponopen": 1,
  "statusbarvisible": 2,
  "toolbarvisible": 1,
  "lefttoolbarpinned": 0,
  "toptoolbarpinned": 0,
  "righttoolbarpinned": 0,
  "bottomtoolbarpinned": 0,
  "toolbars_unpinned_last_save": 0,
  "tallnewobj": 0,
  "boxanimatetime": 200,
  "enablehscroll": 1,
  "enablevscroll": 1,
  "devicewidth": 540.0,
  "description": "D-Thing — Serendipity Synths D-Thing (DFAM Thing) controller. Pattern length (CC16), pattern type (CC17) and clock multiplier (CC18) as automatable 8-position selectors, plus steps 1-8 as notes (C D E F G A B♭ B). SWITCH mirrors the unit's Clock switch: MIDI sends CCs + steps; EXTERNAL and INTERNAL send steps only. Sends through the track's MIDI To (DOREMiDi). Clock and Start/Stop/Continue come from Live's MIDI Sync. Shows the track's MIDI To; never changes routing. Nothing is sent while the device loads.",
  "digest": "Serendipity Synths D-Thing controller",
  "tags": "Serendipity D-Thing DFAM sequencer MIDI",
  "style": "",
  "subpatcher_template": "",
  "boxes": [
   {
    "box": {
     "id": "obj-2",
     "maxclass": "comment",
     "patching_rect": [
      8,
      404,
      80,
      17.0
     ],
     "text": "D-THING",
     "presentation": 1,
     "presentation_rect": [
      8,
      4,
      80,
      17.0
     ],
     "fontsize": 11.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-3",
     "maxclass": "comment",
     "patching_rect": [
      92,
      407,
      250,
      14.0
     ],
     "text": "MIDI To: …",
     "presentation": 1,
     "presentation_rect": [
      92,
      7,
      250,
      14.0
     ],
     "fontsize": 8.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-4",
     "maxclass": "comment",
     "patching_rect": [
      350,
      407,
      34,
      13.5
     ],
     "text": "SWITCH",
     "presentation": 1,
     "presentation_rect": [
      350,
      7,
      34,
      13.5
     ],
     "fontsize": 7.5,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-5",
     "maxclass": "live.tab",
     "patching_rect": [
      386,
      404,
      146,
      16
     ],
     "presentation": 1,
     "presentation_rect": [
      386,
      4,
      146,
      16
     ],
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      "float"
     ],
     "parameter_enable": 1,
     "num_lines_patching": 1,
     "num_lines_presentation": 1,
     "mode": 0,
     "spacing_x": 1.0,
     "spacing_y": 1.0,
     "varname": "ClockSource",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "ClockSource",
       "parameter_longname": "D-Thing Clock Switch",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "MIDI",
        "EXTERNAL",
        "INTERNAL"
       ],
       "parameter_initial_enable": 1,
       "parameter_initial": [
        0
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-6",
     "maxclass": "comment",
     "patching_rect": [
      8,
      431,
      80,
      13.5
     ],
     "text": "LENGTH  CC16",
     "presentation": 1,
     "presentation_rect": [
      8,
      31,
      80,
      13.5
     ],
     "fontsize": 7.5,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-7",
     "maxclass": "live.tab",
     "patching_rect": [
      92,
      428,
      440,
      18
     ],
     "presentation": 1,
     "presentation_rect": [
      92,
      28,
      440,
      18
     ],
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      "float"
     ],
     "parameter_enable": 1,
     "num_lines_patching": 1,
     "num_lines_presentation": 1,
     "mode": 0,
     "spacing_x": 1.0,
     "spacing_y": 1.0,
     "varname": "Length",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Length",
       "parameter_longname": "D-Thing Length",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8"
       ],
       "parameter_initial_enable": 1,
       "parameter_initial": [
        7
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-8",
     "maxclass": "comment",
     "patching_rect": [
      8,
      455,
      80,
      13.5
     ],
     "text": "PATTERN  CC17",
     "presentation": 1,
     "presentation_rect": [
      8,
      55,
      80,
      13.5
     ],
     "fontsize": 7.5,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-9",
     "maxclass": "live.tab",
     "patching_rect": [
      92,
      452,
      440,
      18
     ],
     "presentation": 1,
     "presentation_rect": [
      92,
      52,
      440,
      18
     ],
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      "float"
     ],
     "parameter_enable": 1,
     "num_lines_patching": 1,
     "num_lines_presentation": 1,
     "mode": 0,
     "spacing_x": 1.0,
     "spacing_y": 1.0,
     "varname": "Pattern",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Pattern",
       "parameter_longname": "D-Thing Pattern",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8"
       ],
       "parameter_initial_enable": 1,
       "parameter_initial": [
        0
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-10",
     "maxclass": "comment",
     "patching_rect": [
      8,
      479,
      80,
      13.5
     ],
     "text": "CLOCK  CC18",
     "presentation": 1,
     "presentation_rect": [
      8,
      79,
      80,
      13.5
     ],
     "fontsize": 7.5,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-11",
     "maxclass": "live.tab",
     "patching_rect": [
      92,
      476,
      440,
      18
     ],
     "presentation": 1,
     "presentation_rect": [
      92,
      76,
      440,
      18
     ],
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      "float"
     ],
     "parameter_enable": 1,
     "num_lines_patching": 1,
     "num_lines_presentation": 1,
     "mode": 0,
     "spacing_x": 1.0,
     "spacing_y": 1.0,
     "varname": "Clock",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Clock",
       "parameter_longname": "D-Thing Clock Mult",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "×1",
        "×2",
        "×3",
        "×4",
        "×1",
        "÷2",
        "÷3",
        "÷4"
       ],
       "parameter_initial_enable": 1,
       "parameter_initial": [
        0
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-12",
     "maxclass": "comment",
     "patching_rect": [
      8,
      503,
      80,
      13.5
     ],
     "text": "STEP  note",
     "presentation": 1,
     "presentation_rect": [
      8,
      103,
      80,
      13.5
     ],
     "fontsize": 7.5,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-13",
     "maxclass": "live.text",
     "patching_rect": [
      92.0,
      500,
      52,
      18
     ],
     "text": "1  C",
     "presentation": 1,
     "presentation_rect": [
      92.0,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "1  C",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step1",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step1",
       "parameter_longname": "D-Thing Step 1",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-14",
     "maxclass": "live.text",
     "patching_rect": [
      147.5,
      500,
      52,
      18
     ],
     "text": "2  D",
     "presentation": 1,
     "presentation_rect": [
      147.5,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "2  D",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step2",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step2",
       "parameter_longname": "D-Thing Step 2",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-15",
     "maxclass": "live.text",
     "patching_rect": [
      203.0,
      500,
      52,
      18
     ],
     "text": "3  E",
     "presentation": 1,
     "presentation_rect": [
      203.0,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "3  E",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step3",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step3",
       "parameter_longname": "D-Thing Step 3",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-16",
     "maxclass": "live.text",
     "patching_rect": [
      258.5,
      500,
      52,
      18
     ],
     "text": "4  F",
     "presentation": 1,
     "presentation_rect": [
      258.5,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "4  F",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step4",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step4",
       "parameter_longname": "D-Thing Step 4",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-17",
     "maxclass": "live.text",
     "patching_rect": [
      314.0,
      500,
      52,
      18
     ],
     "text": "5  G",
     "presentation": 1,
     "presentation_rect": [
      314.0,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "5  G",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step5",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step5",
       "parameter_longname": "D-Thing Step 5",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-18",
     "maxclass": "live.text",
     "patching_rect": [
      369.5,
      500,
      52,
      18
     ],
     "text": "6  A",
     "presentation": 1,
     "presentation_rect": [
      369.5,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "6  A",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step6",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step6",
       "parameter_longname": "D-Thing Step 6",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-19",
     "maxclass": "live.text",
     "patching_rect": [
      425.0,
      500,
      52,
      18
     ],
     "text": "7  B♭",
     "presentation": 1,
     "presentation_rect": [
      425.0,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "7  B♭",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step7",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step7",
       "parameter_longname": "D-Thing Step 7",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-20",
     "maxclass": "live.text",
     "patching_rect": [
      480.5,
      500,
      52,
      18
     ],
     "text": "8  B",
     "presentation": 1,
     "presentation_rect": [
      480.5,
      100,
      52,
      18
     ],
     "mode": 0,
     "texton": "8  B",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Step8",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Step8",
       "parameter_longname": "D-Thing Step 8",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-21",
     "maxclass": "comment",
     "patching_rect": [
      8,
      529,
      20,
      13.5
     ],
     "text": "CH",
     "presentation": 1,
     "presentation_rect": [
      8,
      129,
      20,
      13.5
     ],
     "fontsize": 7.5,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-22",
     "maxclass": "live.numbox",
     "patching_rect": [
      30,
      526,
      34,
      18
     ],
     "presentation": 1,
     "presentation_rect": [
      30,
      126,
      34,
      18
     ],
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      "float"
     ],
     "parameter_enable": 1,
     "varname": "Channel",
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "activeslidercolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "tricolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Channel",
       "parameter_longname": "D-Thing MIDI Channel",
       "parameter_type": 1,
       "parameter_invisible": 0,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        1
       ],
       "parameter_mmin": 1,
       "parameter_mmax": 16
      }
     }
    }
   },
   {
    "box": {
     "id": "obj-23",
     "maxclass": "live.text",
     "patching_rect": [
      70,
      526,
      56,
      18
     ],
     "text": "RESEND",
     "presentation": 1,
     "presentation_rect": [
      70,
      126,
      56,
      18
     ],
     "mode": 0,
     "texton": "RESEND",
     "fontsize": 8.0,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "parameter_enable": 1,
     "varname": "Resend",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_shortname": "Resend",
       "parameter_longname": "D-Thing Resend CCs",
       "parameter_type": 2,
       "parameter_invisible": 0,
       "parameter_enum": [
        "0",
        "1"
       ]
      }
     },
     "bgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "bgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "activebgcolor": [
      0.15,
      0.15,
      0.16,
      1.0
     ],
     "activebgoncolor": [
      0.98,
      0.66,
      0.18,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "focusbordercolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ]
    }
   },
   {
    "box": {
     "id": "obj-24",
     "maxclass": "comment",
     "patching_rect": [
      134,
      523,
      400,
      13.0
     ],
     "text": "MIDI Clock: CCs + steps. Clock and Start/Stop = Live Prefs › MIDI Output DOREMiDi › Sync ON.",
     "presentation": 1,
     "presentation_rect": [
      134,
      123,
      400,
      13.0
     ],
     "fontsize": 7.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-25",
     "maxclass": "comment",
     "patching_rect": [
      134,
      534,
      400,
      13.0
     ],
     "text": "Live's transport runs the D-Thing. CLOCK ×/÷ multiplies Live's tempo.",
     "presentation": 1,
     "presentation_rect": [
      134,
      134,
      400,
      13.0
     ],
     "fontsize": 7.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-26",
     "maxclass": "comment",
     "patching_rect": [
      8,
      550,
      526,
      12.5
     ],
     "text": "Set SWITCH to match the unit's Clock switch. Steps need the D-Thing's MIDI Mode and work with every switch position. CC positions 0,16,…,112 (fw ≥ 1.3).",
     "presentation": 1,
     "presentation_rect": [
      8,
      150,
      526,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.55,
      0.55,
      0.57,
      1.0
     ],
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-27",
     "maxclass": "newobj",
     "patching_rect": [
      20,
      20,
      100,
      22
     ],
     "text": "live.thisdevice",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "bang",
      "int",
      "int"
     ]
    }
   },
   {
    "box": {
     "id": "obj-28",
     "maxclass": "newobj",
     "patching_rect": [
      140,
      60,
      120,
      22
     ],
     "text": "js dthing_route.js",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-29",
     "maxclass": "newobj",
     "patching_rect": [
      20,
      60,
      70,
      22
     ],
     "text": "delay 1000",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      "bang"
     ]
    }
   },
   {
    "box": {
     "id": "obj-30",
     "maxclass": "message",
     "patching_rect": [
      20,
      90,
      30,
      22
     ],
     "text": "1",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-31",
     "maxclass": "newobj",
     "patching_rect": [
      20,
      300,
      42,
      22
     ],
     "text": "gate 1",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-32",
     "maxclass": "newobj",
     "patching_rect": [
      20,
      330,
      40,
      22
     ],
     "text": "iter",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-33",
     "maxclass": "newobj",
     "patching_rect": [
      20,
      360,
      49,
      22
     ],
     "text": "midiout",
     "numinlets": 1,
     "numoutlets": 0,
     "outlettype": []
    }
   },
   {
    "box": {
     "id": "obj-34",
     "maxclass": "newobj",
     "patching_rect": [
      300,
      20,
      42,
      22
     ],
     "text": "midiin",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-35",
     "maxclass": "newobj",
     "patching_rect": [
      300,
      60,
      40,
      22
     ],
     "text": "- 1",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-36",
     "maxclass": "newobj",
     "patching_rect": [
      400,
      300,
      56,
      22
     ],
     "text": "gate 1 1",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-37",
     "maxclass": "newobj",
     "patching_rect": [
      560,
      20,
      49,
      22
     ],
     "text": "t b b b",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "bang",
      "bang",
      "bang"
     ]
    }
   },
   {
    "box": {
     "id": "obj-38",
     "maxclass": "newobj",
     "patching_rect": [
      560,
      -10,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-39",
     "maxclass": "newobj",
     "patching_rect": [
      400,
      120,
      40,
      22
     ],
     "text": "+ 176",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-40",
     "maxclass": "newobj",
     "patching_rect": [
      400,
      150,
      40,
      22
     ],
     "text": "i 176",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-41",
     "maxclass": "newobj",
     "patching_rect": [
      400,
      210,
      90,
      22
     ],
     "text": "pack 176 16 0",
     "numinlets": 3,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-42",
     "maxclass": "newobj",
     "patching_rect": [
      400,
      90,
      40,
      22
     ],
     "text": "* 16",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-43",
     "maxclass": "newobj",
     "patching_rect": [
      400,
      240,
      40,
      22
     ],
     "text": "t b i",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "bang",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-44",
     "maxclass": "newobj",
     "patching_rect": [
      540,
      120,
      40,
      22
     ],
     "text": "+ 176",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-45",
     "maxclass": "newobj",
     "patching_rect": [
      540,
      150,
      40,
      22
     ],
     "text": "i 176",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-46",
     "maxclass": "newobj",
     "patching_rect": [
      540,
      210,
      90,
      22
     ],
     "text": "pack 176 17 0",
     "numinlets": 3,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-47",
     "maxclass": "newobj",
     "patching_rect": [
      540,
      90,
      40,
      22
     ],
     "text": "* 16",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-48",
     "maxclass": "newobj",
     "patching_rect": [
      540,
      240,
      40,
      22
     ],
     "text": "t b i",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "bang",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-49",
     "maxclass": "newobj",
     "patching_rect": [
      680,
      120,
      40,
      22
     ],
     "text": "+ 176",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-50",
     "maxclass": "newobj",
     "patching_rect": [
      680,
      150,
      40,
      22
     ],
     "text": "i 176",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-51",
     "maxclass": "newobj",
     "patching_rect": [
      680,
      210,
      90,
      22
     ],
     "text": "pack 176 18 0",
     "numinlets": 3,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-52",
     "maxclass": "newobj",
     "patching_rect": [
      680,
      90,
      40,
      22
     ],
     "text": "* 16",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-53",
     "maxclass": "newobj",
     "patching_rect": [
      680,
      240,
      40,
      22
     ],
     "text": "t b i",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "bang",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-54",
     "maxclass": "newobj",
     "patching_rect": [
      1700,
      20,
      40,
      22
     ],
     "text": "t i i",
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
     "id": "obj-55",
     "maxclass": "newobj",
     "patching_rect": [
      1700,
      50,
      40,
      22
     ],
     "text": "== 0",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-56",
     "maxclass": "newobj",
     "patching_rect": [
      1700,
      80,
      40,
      22
     ],
     "text": "t i i",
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
     "id": "obj-57",
     "maxclass": "newobj",
     "patching_rect": [
      1700,
      110,
      100,
      22
     ],
     "text": "prepend active",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-58",
     "maxclass": "newobj",
     "patching_rect": [
      1820,
      50,
      40,
      22
     ],
     "text": "sel 0",
     "numinlets": 2,
     "numoutlets": 2,
     "outlettype": [
      "bang",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-59",
     "maxclass": "newobj",
     "patching_rect": [
      1900,
      50,
      70,
      22
     ],
     "text": "sel 0 1 2",
     "numinlets": 4,
     "numoutlets": 4,
     "outlettype": [
      "bang",
      "bang",
      "bang",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-60",
     "maxclass": "message",
     "patching_rect": [
      1900,
      90,
      672,
      22
     ],
     "text": "set MIDI Clock: CCs + steps. Clock and Start/Stop = Live Prefs › MIDI Output DOREMiDi › Sync ON.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-61",
     "maxclass": "message",
     "patching_rect": [
      1900,
      120,
      511,
      22
     ],
     "text": "set Live's transport runs the D-Thing. CLOCK ×/÷ multiplies Live's tempo.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-62",
     "maxclass": "message",
     "patching_rect": [
      1940,
      150,
      581,
      22
     ],
     "text": "set External: the analog Trigger In sets the pace. Only the steps (notes) are sent.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-63",
     "maxclass": "message",
     "patching_rect": [
      1940,
      180,
      791,
      22
     ],
     "text": "set CCs + Start/Stop are ignored here - set length/pattern and Run on the unit. Running steps wait for a trigger.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-64",
     "maxclass": "message",
     "patching_rect": [
      1980,
      210,
      637,
      22
     ],
     "text": "set Internal: the Tempo knob (or tap tempo) sets the pace. Only the steps (notes) are sent.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-65",
     "maxclass": "message",
     "patching_rect": [
      1980,
      240,
      770,
      22
     ],
     "text": "set CCs + Start/Stop are ignored here - set length/pattern and Run on the unit. Running steps wait for a beat.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-66",
     "maxclass": "newobj",
     "patching_rect": [
      820,
      120,
      40,
      22
     ],
     "text": "+ 144",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-67",
     "maxclass": "newobj",
     "patching_rect": [
      820,
      150,
      40,
      22
     ],
     "text": "i 144",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-68",
     "maxclass": "newobj",
     "patching_rect": [
      820,
      210,
      90,
      22
     ],
     "text": "pack 144 0 0",
     "numinlets": 3,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-69",
     "maxclass": "newobj",
     "patching_rect": [
      820,
      90,
      110,
      22
     ],
     "text": "makenote 100 120",
     "numinlets": 3,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-70",
     "maxclass": "newobj",
     "patching_rect": [
      820,
      240,
      40,
      22
     ],
     "text": "t b i",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "bang",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-71",
     "maxclass": "newobj",
     "patching_rect": [
      960,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-72",
     "maxclass": "message",
     "patching_rect": [
      960,
      50,
      30,
      22
     ],
     "text": "60",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-73",
     "maxclass": "newobj",
     "patching_rect": [
      1050,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-74",
     "maxclass": "message",
     "patching_rect": [
      1050,
      50,
      30,
      22
     ],
     "text": "62",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-75",
     "maxclass": "newobj",
     "patching_rect": [
      1140,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-76",
     "maxclass": "message",
     "patching_rect": [
      1140,
      50,
      30,
      22
     ],
     "text": "64",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-77",
     "maxclass": "newobj",
     "patching_rect": [
      1230,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-78",
     "maxclass": "message",
     "patching_rect": [
      1230,
      50,
      30,
      22
     ],
     "text": "65",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-79",
     "maxclass": "newobj",
     "patching_rect": [
      1320,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-80",
     "maxclass": "message",
     "patching_rect": [
      1320,
      50,
      30,
      22
     ],
     "text": "67",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-81",
     "maxclass": "newobj",
     "patching_rect": [
      1410,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-82",
     "maxclass": "message",
     "patching_rect": [
      1410,
      50,
      30,
      22
     ],
     "text": "69",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-83",
     "maxclass": "newobj",
     "patching_rect": [
      1500,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-84",
     "maxclass": "message",
     "patching_rect": [
      1500,
      50,
      30,
      22
     ],
     "text": "70",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-85",
     "maxclass": "newobj",
     "patching_rect": [
      1590,
      20,
      80,
      22
     ],
     "text": "route 1 bang",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-86",
     "maxclass": "message",
     "patching_rect": [
      1590,
      50,
      30,
      22
     ],
     "text": "71",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-1",
     "maxclass": "panel",
     "patching_rect": [
      0,
      400,
      540,
      169
     ],
     "presentation": 1,
     "presentation_rect": [
      0,
      0,
      540,
      169
     ],
     "mode": 0,
     "bgcolor": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.07,
      0.07,
      0.075,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 1,
     "rounded": 4,
     "numinlets": 1,
     "numoutlets": 0
    }
   }
  ],
  "lines": [
   {
    "patchline": {
     "source": [
      "obj-27",
      0
     ],
     "destination": [
      "obj-28",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-28",
      0
     ],
     "destination": [
      "obj-3",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-27",
      0
     ],
     "destination": [
      "obj-29",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-29",
      0
     ],
     "destination": [
      "obj-30",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-30",
      0
     ],
     "destination": [
      "obj-31",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-31",
      0
     ],
     "destination": [
      "obj-32",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-32",
      0
     ],
     "destination": [
      "obj-33",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-34",
      0
     ],
     "destination": [
      "obj-33",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-22",
      0
     ],
     "destination": [
      "obj-35",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-36",
      0
     ],
     "destination": [
      "obj-31",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-23",
      0
     ],
     "destination": [
      "obj-38",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-38",
      0
     ],
     "destination": [
      "obj-37",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-38",
      1
     ],
     "destination": [
      "obj-37",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-35",
      0
     ],
     "destination": [
      "obj-39",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-39",
      0
     ],
     "destination": [
      "obj-40",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-40",
      0
     ],
     "destination": [
      "obj-41",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-41",
      0
     ],
     "destination": [
      "obj-36",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-7",
      0
     ],
     "destination": [
      "obj-42",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-42",
      0
     ],
     "destination": [
      "obj-43",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-43",
      1
     ],
     "destination": [
      "obj-41",
      2
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-43",
      0
     ],
     "destination": [
      "obj-40",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-37",
      2
     ],
     "destination": [
      "obj-7",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-35",
      0
     ],
     "destination": [
      "obj-44",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-44",
      0
     ],
     "destination": [
      "obj-45",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-45",
      0
     ],
     "destination": [
      "obj-46",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-46",
      0
     ],
     "destination": [
      "obj-36",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-9",
      0
     ],
     "destination": [
      "obj-47",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-47",
      0
     ],
     "destination": [
      "obj-48",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-48",
      1
     ],
     "destination": [
      "obj-46",
      2
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-48",
      0
     ],
     "destination": [
      "obj-45",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-37",
      1
     ],
     "destination": [
      "obj-9",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-35",
      0
     ],
     "destination": [
      "obj-49",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-49",
      0
     ],
     "destination": [
      "obj-50",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-50",
      0
     ],
     "destination": [
      "obj-51",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-51",
      0
     ],
     "destination": [
      "obj-36",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-11",
      0
     ],
     "destination": [
      "obj-52",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-52",
      0
     ],
     "destination": [
      "obj-53",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-53",
      1
     ],
     "destination": [
      "obj-51",
      2
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-53",
      0
     ],
     "destination": [
      "obj-50",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-37",
      0
     ],
     "destination": [
      "obj-11",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-5",
      0
     ],
     "destination": [
      "obj-54",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-54",
      1
     ],
     "destination": [
      "obj-55",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-55",
      0
     ],
     "destination": [
      "obj-56",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-56",
      1
     ],
     "destination": [
      "obj-36",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-56",
      0
     ],
     "destination": [
      "obj-57",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-57",
      0
     ],
     "destination": [
      "obj-7",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-57",
      0
     ],
     "destination": [
      "obj-9",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-57",
      0
     ],
     "destination": [
      "obj-11",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-57",
      0
     ],
     "destination": [
      "obj-23",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-54",
      0
     ],
     "destination": [
      "obj-58",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-58",
      0
     ],
     "destination": [
      "obj-37",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-54",
      1
     ],
     "destination": [
      "obj-59",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-59",
      0
     ],
     "destination": [
      "obj-60",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-60",
      0
     ],
     "destination": [
      "obj-24",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-59",
      0
     ],
     "destination": [
      "obj-61",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-61",
      0
     ],
     "destination": [
      "obj-25",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-59",
      1
     ],
     "destination": [
      "obj-62",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-62",
      0
     ],
     "destination": [
      "obj-24",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-59",
      1
     ],
     "destination": [
      "obj-63",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-63",
      0
     ],
     "destination": [
      "obj-25",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-59",
      2
     ],
     "destination": [
      "obj-64",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-64",
      0
     ],
     "destination": [
      "obj-24",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-59",
      2
     ],
     "destination": [
      "obj-65",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-65",
      0
     ],
     "destination": [
      "obj-25",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-35",
      0
     ],
     "destination": [
      "obj-66",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-66",
      0
     ],
     "destination": [
      "obj-67",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-67",
      0
     ],
     "destination": [
      "obj-68",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-68",
      0
     ],
     "destination": [
      "obj-31",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-69",
      1
     ],
     "destination": [
      "obj-68",
      2
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-69",
      0
     ],
     "destination": [
      "obj-70",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-70",
      1
     ],
     "destination": [
      "obj-68",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-70",
      0
     ],
     "destination": [
      "obj-67",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-13",
      0
     ],
     "destination": [
      "obj-71",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-71",
      0
     ],
     "destination": [
      "obj-72",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-71",
      1
     ],
     "destination": [
      "obj-72",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-72",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-14",
      0
     ],
     "destination": [
      "obj-73",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-73",
      0
     ],
     "destination": [
      "obj-74",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-73",
      1
     ],
     "destination": [
      "obj-74",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-74",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-15",
      0
     ],
     "destination": [
      "obj-75",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-75",
      0
     ],
     "destination": [
      "obj-76",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-75",
      1
     ],
     "destination": [
      "obj-76",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-76",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-16",
      0
     ],
     "destination": [
      "obj-77",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-77",
      0
     ],
     "destination": [
      "obj-78",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-77",
      1
     ],
     "destination": [
      "obj-78",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-78",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-17",
      0
     ],
     "destination": [
      "obj-79",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-79",
      0
     ],
     "destination": [
      "obj-80",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-79",
      1
     ],
     "destination": [
      "obj-80",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-80",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-18",
      0
     ],
     "destination": [
      "obj-81",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-81",
      0
     ],
     "destination": [
      "obj-82",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-81",
      1
     ],
     "destination": [
      "obj-82",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-82",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-19",
      0
     ],
     "destination": [
      "obj-83",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-83",
      0
     ],
     "destination": [
      "obj-84",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-83",
      1
     ],
     "destination": [
      "obj-84",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-84",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-20",
      0
     ],
     "destination": [
      "obj-85",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-85",
      0
     ],
     "destination": [
      "obj-86",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-85",
      1
     ],
     "destination": [
      "obj-86",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-86",
      0
     ],
     "destination": [
      "obj-69",
      0
     ]
    }
   }
  ],
  "dependency_cache": [],
  "autosave": 0
 }
}