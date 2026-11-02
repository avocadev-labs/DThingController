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
   560.0,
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
  "devicewidth": 560.0,
  "description": "D-Thing — Serendipity Synths D-Thing (DFAM Thing) controller. Pattern length (CC16), pattern type (CC17) and clock multiplier (CC18, Speed) as automatable 8-position knobs, plus steps 1-8 as notes (C D E F G A B♭ B). Clock mirrors the unit's Clock switch: MIDI sends CCs + steps; External and Internal send steps only. Sends through the track's MIDI To (DOREMiDi). Clock and Start/Stop/Continue come from Live's MIDI Sync. Shows the track's MIDI To; never changes routing. Nothing is sent while the device loads.",
  "digest": "Serendipity Synths D-Thing controller",
  "tags": "Serendipity D-Thing DFAM sequencer MIDI",
  "style": "",
  "subpatcher_template": "",
  "boxes": [
   {
    "box": {
     "id": "obj-8",
     "maxclass": "comment",
     "patching_rect": [
      26,
      413,
      306,
      15.0
     ],
     "text": "MIDI To: …",
     "presentation": 1,
     "presentation_rect": [
      26,
      13,
      306,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Andale Mono",
     "fontface": 0,
     "textcolor": [
      0.88,
      0.92,
      1.0,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-9",
     "maxclass": "comment",
     "patching_rect": [
      26,
      429,
      306,
      15.0
     ],
     "text": "MIDI clock: knobs + steps sent",
     "presentation": 1,
     "presentation_rect": [
      26,
      29,
      306,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Andale Mono",
     "fontface": 0,
     "textcolor": [
      0.88,
      0.92,
      1.0,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0,
     "varname": "LcdHint"
    }
   },
   {
    "box": {
     "id": "obj-10",
     "maxclass": "comment",
     "patching_rect": [
      294,
      456,
      108,
      28
     ],
     "text": "D-Thing",
     "presentation": 1,
     "presentation_rect": [
      294,
      56,
      108,
      28
     ],
     "fontsize": 20.0,
     "fontname": "Arial",
     "fontface": 3,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-11",
     "maxclass": "comment",
     "patching_rect": [
      298,
      486,
      104,
      12.5
     ],
     "text": "DFAM sequencer · MIDI",
     "presentation": 1,
     "presentation_rect": [
      298,
      86,
      104,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-12",
     "maxclass": "live.dial",
     "patching_rect": [
      20,
      455,
      48,
      40
     ],
     "presentation": 1,
     "presentation_rect": [
      20,
      55,
      48,
      40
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
     "varname": "Length",
     "showname": 0,
     "shownumber": 1,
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
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "dialcolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "activedialcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "needlecolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activeneedlecolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "panelcolor": [
      0.05,
      0.05,
      0.055,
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
     "id": "obj-13",
     "maxclass": "comment",
     "patching_rect": [
      14,
      495,
      60,
      14.0
     ],
     "text": "Length",
     "presentation": 1,
     "presentation_rect": [
      14,
      95,
      60,
      14.0
     ],
     "fontsize": 8.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-14",
     "maxclass": "comment",
     "patching_rect": [
      14,
      505,
      60,
      12.0
     ],
     "text": "CC16",
     "presentation": 1,
     "presentation_rect": [
      14,
      105,
      60,
      12.0
     ],
     "fontsize": 6.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-15",
     "maxclass": "live.dial",
     "patching_rect": [
      82,
      455,
      48,
      40
     ],
     "presentation": 1,
     "presentation_rect": [
      82,
      55,
      48,
      40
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
     "varname": "Pattern",
     "showname": 0,
     "shownumber": 1,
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
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "dialcolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "activedialcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "needlecolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activeneedlecolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "panelcolor": [
      0.05,
      0.05,
      0.055,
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
     "maxclass": "comment",
     "patching_rect": [
      76,
      495,
      60,
      14.0
     ],
     "text": "Pattern",
     "presentation": 1,
     "presentation_rect": [
      76,
      95,
      60,
      14.0
     ],
     "fontsize": 8.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-17",
     "maxclass": "comment",
     "patching_rect": [
      76,
      505,
      60,
      12.0
     ],
     "text": "CC17",
     "presentation": 1,
     "presentation_rect": [
      76,
      105,
      60,
      12.0
     ],
     "fontsize": 6.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-18",
     "maxclass": "live.dial",
     "patching_rect": [
      144,
      455,
      48,
      40
     ],
     "presentation": 1,
     "presentation_rect": [
      144,
      55,
      48,
      40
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
     "varname": "Clock",
     "showname": 0,
     "shownumber": 1,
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
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "dialcolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "activedialcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "needlecolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activeneedlecolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "panelcolor": [
      0.05,
      0.05,
      0.055,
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
     "maxclass": "comment",
     "patching_rect": [
      138,
      495,
      60,
      14.0
     ],
     "text": "Speed",
     "presentation": 1,
     "presentation_rect": [
      138,
      95,
      60,
      14.0
     ],
     "fontsize": 8.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-20",
     "maxclass": "comment",
     "patching_rect": [
      138,
      505,
      60,
      12.0
     ],
     "text": "CC18",
     "presentation": 1,
     "presentation_rect": [
      138,
      105,
      60,
      12.0
     ],
     "fontsize": 6.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-21",
     "maxclass": "live.tab",
     "patching_rect": [
      212,
      456,
      62,
      38
     ],
     "presentation": 1,
     "presentation_rect": [
      212,
      56,
      62,
      38
     ],
     "fontsize": 7.5,
     "fontname": "Arial Bold",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      "float"
     ],
     "parameter_enable": 1,
     "num_lines_patching": 3,
     "num_lines_presentation": 3,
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
        "External",
        "Internal"
       ],
       "parameter_initial_enable": 1,
       "parameter_initial": [
        0
       ]
      }
     },
     "bgcolor": [
      0.05,
      0.05,
      0.055,
      1.0
     ],
     "bgoncolor": [
      0.8,
      0.8,
      0.83,
      1.0
     ],
     "activebgcolor": [
      0.05,
      0.05,
      0.055,
      1.0
     ],
     "activebgoncolor": [
      0.8,
      0.8,
      0.83,
      1.0
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textoncolor": [
      0.05,
      0.05,
      0.055,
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
     "id": "obj-22",
     "maxclass": "comment",
     "patching_rect": [
      212,
      495,
      62,
      14.0
     ],
     "text": "Clock",
     "presentation": 1,
     "presentation_rect": [
      212,
      95,
      62,
      14.0
     ],
     "fontsize": 8.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-23",
     "maxclass": "comment",
     "patching_rect": [
      20,
      517,
      30,
      15.0
     ],
     "text": "1",
     "presentation": 1,
     "presentation_rect": [
      20,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-24",
     "maxclass": "live.text",
     "patching_rect": [
      24,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      24,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-25",
     "maxclass": "comment",
     "patching_rect": [
      20,
      553,
      30,
      12.5
     ],
     "text": "C",
     "presentation": 1,
     "presentation_rect": [
      20,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-26",
     "maxclass": "comment",
     "patching_rect": [
      66,
      517,
      30,
      15.0
     ],
     "text": "2",
     "presentation": 1,
     "presentation_rect": [
      66,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-27",
     "maxclass": "live.text",
     "patching_rect": [
      70,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      70,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-28",
     "maxclass": "comment",
     "patching_rect": [
      66,
      553,
      30,
      12.5
     ],
     "text": "D",
     "presentation": 1,
     "presentation_rect": [
      66,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-29",
     "maxclass": "comment",
     "patching_rect": [
      112,
      517,
      30,
      15.0
     ],
     "text": "3",
     "presentation": 1,
     "presentation_rect": [
      112,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-30",
     "maxclass": "live.text",
     "patching_rect": [
      116,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      116,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-31",
     "maxclass": "comment",
     "patching_rect": [
      112,
      553,
      30,
      12.5
     ],
     "text": "E",
     "presentation": 1,
     "presentation_rect": [
      112,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-32",
     "maxclass": "comment",
     "patching_rect": [
      158,
      517,
      30,
      15.0
     ],
     "text": "4",
     "presentation": 1,
     "presentation_rect": [
      158,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-33",
     "maxclass": "live.text",
     "patching_rect": [
      162,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      162,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-34",
     "maxclass": "comment",
     "patching_rect": [
      158,
      553,
      30,
      12.5
     ],
     "text": "F",
     "presentation": 1,
     "presentation_rect": [
      158,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-35",
     "maxclass": "comment",
     "patching_rect": [
      204,
      517,
      30,
      15.0
     ],
     "text": "5",
     "presentation": 1,
     "presentation_rect": [
      204,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-36",
     "maxclass": "live.text",
     "patching_rect": [
      208,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      208,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-37",
     "maxclass": "comment",
     "patching_rect": [
      204,
      553,
      30,
      12.5
     ],
     "text": "G",
     "presentation": 1,
     "presentation_rect": [
      204,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-38",
     "maxclass": "comment",
     "patching_rect": [
      250,
      517,
      30,
      15.0
     ],
     "text": "6",
     "presentation": 1,
     "presentation_rect": [
      250,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-39",
     "maxclass": "live.text",
     "patching_rect": [
      254,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      254,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-40",
     "maxclass": "comment",
     "patching_rect": [
      250,
      553,
      30,
      12.5
     ],
     "text": "A",
     "presentation": 1,
     "presentation_rect": [
      250,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-41",
     "maxclass": "comment",
     "patching_rect": [
      296,
      517,
      30,
      15.0
     ],
     "text": "7",
     "presentation": 1,
     "presentation_rect": [
      296,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-42",
     "maxclass": "live.text",
     "patching_rect": [
      300,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      300,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-43",
     "maxclass": "comment",
     "patching_rect": [
      296,
      553,
      30,
      12.5
     ],
     "text": "B♭",
     "presentation": 1,
     "presentation_rect": [
      296,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-44",
     "maxclass": "comment",
     "patching_rect": [
      342,
      517,
      30,
      15.0
     ],
     "text": "8",
     "presentation": 1,
     "presentation_rect": [
      342,
      117,
      30,
      15.0
     ],
     "fontsize": 9.0,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-45",
     "maxclass": "live.text",
     "patching_rect": [
      346,
      530,
      22,
      22
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      346,
      130,
      22,
      22
     ],
     "mode": 0,
     "texton": "",
     "rounded": 11.0,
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
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "bgoncolor": [
      1.0,
      0.5,
      0.36,
      1.0
     ],
     "activebgcolor": [
      0.84,
      0.25,
      0.15,
      1.0
     ],
     "activebgoncolor": [
      1.0,
      0.5,
      0.36,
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
     "id": "obj-46",
     "maxclass": "comment",
     "patching_rect": [
      342,
      553,
      30,
      12.5
     ],
     "text": "B",
     "presentation": 1,
     "presentation_rect": [
      342,
      153,
      30,
      12.5
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-48",
     "maxclass": "comment",
     "patching_rect": [
      494,
      406,
      50,
      12.0
     ],
     "text": "RESEND",
     "presentation": 1,
     "presentation_rect": [
      494,
      6,
      50,
      12.0
     ],
     "fontsize": 6.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-49",
     "maxclass": "live.text",
     "patching_rect": [
      511,
      418,
      16,
      16
     ],
     "text": "",
     "presentation": 1,
     "presentation_rect": [
      511,
      18,
      16,
      16
     ],
     "mode": 0,
     "texton": "",
     "rounded": 8.0,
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
      0.05,
      0.05,
      0.055,
      1.0
     ],
     "bgoncolor": [
      0.8,
      0.8,
      0.83,
      1.0
     ],
     "activebgcolor": [
      0.05,
      0.05,
      0.055,
      1.0
     ],
     "activebgoncolor": [
      0.8,
      0.8,
      0.83,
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
     "id": "obj-50",
     "maxclass": "comment",
     "patching_rect": [
      414,
      422,
      60,
      14.0
     ],
     "text": "MIDI In",
     "presentation": 1,
     "presentation_rect": [
      414,
      22,
      60,
      14.0
     ],
     "fontsize": 8.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-51",
     "maxclass": "comment",
     "patching_rect": [
      414,
      441,
      20,
      13.5
     ],
     "text": "CH",
     "presentation": 1,
     "presentation_rect": [
      414,
      41,
      20,
      13.5
     ],
     "fontsize": 7.5,
     "fontname": "Arial",
     "fontface": 1,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-52",
     "maxclass": "live.numbox",
     "patching_rect": [
      436,
      439,
      34,
      16
     ],
     "presentation": 1,
     "presentation_rect": [
      436,
      39,
      34,
      16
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
      0.05,
      0.05,
      0.055,
      1.0
     ],
     "tricolor": [
      0.62,
      0.62,
      0.64,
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
     "id": "obj-54",
     "maxclass": "comment",
     "patching_rect": [
      414,
      466,
      138,
      56
     ],
     "text": "Live's transport runs the D-Thing. Clock + Start/Stop = Live Prefs › MIDI › DOREMiDi › Sync ON. Speed ×/÷ multiplies Live's tempo.",
     "presentation": 1,
     "presentation_rect": [
      414,
      66,
      138,
      56
     ],
     "fontsize": 6.5,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0,
     "varname": "SideHint"
    }
   },
   {
    "box": {
     "id": "obj-55",
     "maxclass": "comment",
     "patching_rect": [
      414,
      524,
      138,
      40
     ],
     "text": "Set Clock to match the unit's switch. Steps need the D-Thing's MIDI Mode. CC positions 0,16…112 (fw ≥ 1.3).",
     "presentation": 1,
     "presentation_rect": [
      414,
      124,
      138,
      40
     ],
     "fontsize": 6.0,
     "fontname": "Arial",
     "fontface": 0,
     "textcolor": [
      0.62,
      0.62,
      0.64,
      1.0
     ],
     "textjustification": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-56",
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
     "id": "obj-57",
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
     "id": "obj-58",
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
     "id": "obj-59",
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
     "id": "obj-60",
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
     "id": "obj-61",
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
     "id": "obj-62",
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
     "id": "obj-63",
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
     "id": "obj-64",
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
     "id": "obj-65",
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
     "id": "obj-66",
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
     "id": "obj-67",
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
     "id": "obj-68",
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
     "id": "obj-69",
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
     "id": "obj-70",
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
     "id": "obj-71",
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
     "id": "obj-72",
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
     "id": "obj-73",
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
     "id": "obj-74",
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
     "id": "obj-75",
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
     "id": "obj-76",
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
     "id": "obj-77",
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
     "id": "obj-78",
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
     "id": "obj-79",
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
     "id": "obj-80",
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
     "id": "obj-81",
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
     "id": "obj-82",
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
     "id": "obj-83",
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
     "id": "obj-84",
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
     "id": "obj-85",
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
     "id": "obj-86",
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
     "id": "obj-87",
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
     "id": "obj-88",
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
     "id": "obj-89",
     "maxclass": "message",
     "patching_rect": [
      1900,
      90,
      238,
      22
     ],
     "text": "set MIDI clock: knobs + steps sent",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-90",
     "maxclass": "message",
     "patching_rect": [
      1900,
      120,
      938,
      22
     ],
     "text": "set Live's transport runs the D-Thing. Clock + Start/Stop = Live Prefs › MIDI › DOREMiDi › Sync ON. Speed ×/÷ multiplies Live's tempo.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-91",
     "maxclass": "message",
     "patching_rect": [
      1940,
      150,
      210,
      22
     ],
     "text": "set External clock: steps only",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-92",
     "maxclass": "message",
     "patching_rect": [
      1940,
      180,
      714,
      22
     ],
     "text": "set Trigger In sets the pace. Knobs + Start/Stop are ignored - set length/pattern and Run on the unit.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-93",
     "maxclass": "message",
     "patching_rect": [
      1980,
      210,
      210,
      22
     ],
     "text": "set Internal clock: steps only",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-94",
     "maxclass": "message",
     "patching_rect": [
      1980,
      240,
      742,
      22
     ],
     "text": "set The Tempo knob sets the pace. Knobs + Start/Stop are ignored - set length/pattern and Run on the unit.",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ]
    }
   },
   {
    "box": {
     "id": "obj-95",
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
     "id": "obj-96",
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
     "id": "obj-97",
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
     "id": "obj-98",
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
     "id": "obj-99",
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
     "id": "obj-100",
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
     "id": "obj-101",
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
     "id": "obj-102",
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
     "id": "obj-103",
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
     "id": "obj-104",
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
     "id": "obj-105",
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
     "id": "obj-106",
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
     "id": "obj-107",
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
     "id": "obj-108",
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
     "id": "obj-109",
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
     "id": "obj-110",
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
     "id": "obj-111",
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
     "id": "obj-112",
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
     "id": "obj-113",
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
     "id": "obj-114",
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
     "id": "obj-115",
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
     "id": "obj-53",
     "maxclass": "panel",
     "patching_rect": [
      407,
      462,
      147,
      1
     ],
     "presentation": 1,
     "presentation_rect": [
      407,
      62,
      147,
      1
     ],
     "mode": 0,
     "bgcolor": [
      0.78,
      0.78,
      0.8,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.78,
      0.78,
      0.8,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-47",
     "maxclass": "panel",
     "patching_rect": [
      406,
      406,
      1,
      157
     ],
     "presentation": 1,
     "presentation_rect": [
      406,
      6,
      1,
      157
     ],
     "mode": 0,
     "bgcolor": [
      0.78,
      0.78,
      0.8,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.78,
      0.78,
      0.8,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 0,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-7",
     "maxclass": "panel",
     "patching_rect": [
      22,
      411,
      312,
      36
     ],
     "presentation": 1,
     "presentation_rect": [
      22,
      11,
      312,
      36
     ],
     "mode": 0,
     "bgcolor": [
      0.12,
      0.22,
      0.86,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.12,
      0.22,
      0.86,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 1,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-6",
     "maxclass": "panel",
     "patching_rect": [
      16,
      407,
      324,
      44
     ],
     "presentation": 1,
     "presentation_rect": [
      16,
      7,
      324,
      44
     ],
     "mode": 0,
     "bgcolor": [
      0.6,
      0.62,
      0.66,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.6,
      0.62,
      0.66,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 2,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-5",
     "maxclass": "panel",
     "patching_rect": [
      548,
      557,
      7,
      7
     ],
     "presentation": 1,
     "presentation_rect": [
      548,
      157,
      7,
      7
     ],
     "mode": 0,
     "bgcolor": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 3.5,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-4",
     "maxclass": "panel",
     "patching_rect": [
      5,
      557,
      7,
      7
     ],
     "presentation": 1,
     "presentation_rect": [
      5,
      157,
      7,
      7
     ],
     "mode": 0,
     "bgcolor": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 3.5,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-3",
     "maxclass": "panel",
     "patching_rect": [
      548,
      405,
      7,
      7
     ],
     "presentation": 1,
     "presentation_rect": [
      548,
      5,
      7,
      7
     ],
     "mode": 0,
     "bgcolor": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 3.5,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-2",
     "maxclass": "panel",
     "patching_rect": [
      5,
      405,
      7,
      7
     ],
     "presentation": 1,
     "presentation_rect": [
      5,
      5,
      7,
      7
     ],
     "mode": 0,
     "bgcolor": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.3,
      0.3,
      0.32,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 0,
     "rounded": 3.5,
     "numinlets": 1,
     "numoutlets": 0
    }
   },
   {
    "box": {
     "id": "obj-1",
     "maxclass": "panel",
     "patching_rect": [
      0,
      400,
      560,
      169
     ],
     "presentation": 1,
     "presentation_rect": [
      0,
      0,
      560,
      169
     ],
     "mode": 0,
     "bgcolor": [
      0.1,
      0.105,
      0.11,
      1.0
     ],
     "bgfillcolor_type": "color",
     "bgfillcolor_color": [
      0.1,
      0.105,
      0.11,
      1.0
     ],
     "bordercolor": [
      0.24,
      0.24,
      0.25,
      1.0
     ],
     "border": 1,
     "rounded": 6,
     "numinlets": 1,
     "numoutlets": 0
    }
   }
  ],
  "lines": [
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
      "obj-8",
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
      "obj-62",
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
      "obj-62",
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
      "obj-64",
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
      "obj-60",
      1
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
      "obj-67",
      0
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
      "obj-66",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-67",
      1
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
      "obj-64",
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
      "obj-69",
      1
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
      0
     ],
     "destination": [
      "obj-65",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-12",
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
      "obj-72",
      1
     ],
     "destination": [
      "obj-70",
      2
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
      "obj-66",
      2
     ],
     "destination": [
      "obj-12",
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
      1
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
      "obj-65",
      1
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
      "obj-77",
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
      "obj-75",
      2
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
      "obj-74",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-66",
      1
     ],
     "destination": [
      "obj-15",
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
      "obj-79",
      1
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
      "obj-80",
      0
     ],
     "destination": [
      "obj-65",
      1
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
      "obj-82",
      1
     ],
     "destination": [
      "obj-80",
      2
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
      "obj-79",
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
      "obj-18",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-21",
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
      "obj-85",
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
      "obj-65",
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
      "obj-86",
      0
     ],
     "destination": [
      "obj-12",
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
      "obj-15",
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
      "obj-18",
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
      "obj-49",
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
      "obj-87",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-87",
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
      "obj-83",
      1
     ],
     "destination": [
      "obj-88",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-88",
      0
     ],
     "destination": [
      "obj-89",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-89",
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
      "obj-88",
      0
     ],
     "destination": [
      "obj-90",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-90",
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
      "obj-88",
      1
     ],
     "destination": [
      "obj-91",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-91",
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
      "obj-88",
      1
     ],
     "destination": [
      "obj-92",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-92",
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
      "obj-88",
      2
     ],
     "destination": [
      "obj-93",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-93",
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
      "obj-88",
      2
     ],
     "destination": [
      "obj-94",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-94",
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
      "obj-64",
      0
     ],
     "destination": [
      "obj-95",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-95",
      0
     ],
     "destination": [
      "obj-96",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-96",
      0
     ],
     "destination": [
      "obj-97",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-97",
      0
     ],
     "destination": [
      "obj-60",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-98",
      1
     ],
     "destination": [
      "obj-97",
      2
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-98",
      0
     ],
     "destination": [
      "obj-99",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-99",
      1
     ],
     "destination": [
      "obj-97",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-99",
      0
     ],
     "destination": [
      "obj-96",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-24",
      0
     ],
     "destination": [
      "obj-100",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-100",
      0
     ],
     "destination": [
      "obj-101",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-100",
      1
     ],
     "destination": [
      "obj-101",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-101",
      0
     ],
     "destination": [
      "obj-98",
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
      "obj-102",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-102",
      0
     ],
     "destination": [
      "obj-103",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-102",
      1
     ],
     "destination": [
      "obj-103",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-103",
      0
     ],
     "destination": [
      "obj-98",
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
      "obj-104",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-104",
      0
     ],
     "destination": [
      "obj-105",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-104",
      1
     ],
     "destination": [
      "obj-105",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-105",
      0
     ],
     "destination": [
      "obj-98",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-33",
      0
     ],
     "destination": [
      "obj-106",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-106",
      0
     ],
     "destination": [
      "obj-107",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-106",
      1
     ],
     "destination": [
      "obj-107",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-107",
      0
     ],
     "destination": [
      "obj-98",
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
      "obj-108",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-108",
      0
     ],
     "destination": [
      "obj-109",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-108",
      1
     ],
     "destination": [
      "obj-109",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-109",
      0
     ],
     "destination": [
      "obj-98",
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
      "obj-110",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-110",
      0
     ],
     "destination": [
      "obj-111",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-110",
      1
     ],
     "destination": [
      "obj-111",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-111",
      0
     ],
     "destination": [
      "obj-98",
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
      "obj-112",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-112",
      0
     ],
     "destination": [
      "obj-113",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-112",
      1
     ],
     "destination": [
      "obj-113",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-113",
      0
     ],
     "destination": [
      "obj-98",
      0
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
      "obj-114",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-114",
      0
     ],
     "destination": [
      "obj-115",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-114",
      1
     ],
     "destination": [
      "obj-115",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "obj-115",
      0
     ],
     "destination": [
      "obj-98",
      0
     ]
    }
   }
  ],
  "dependency_cache": [],
  "autosave": 0
 }
}