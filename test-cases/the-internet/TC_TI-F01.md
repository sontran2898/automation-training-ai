# TI-F01 — The Internet (Herokuapp) practice pages

> **Surface:** `ui`. Source: Hang's sample test-case list (TC01–TC14). Numbering, wording and data are kept exactly as in the source list.
> The source list has no acceptance criteria, so `covers` is `n/a` and risk/flow are set uniformly (Medium / Happy) except TC02.

---

### TC01 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Form Authentication - Login successful with valid credentials**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/login | |
| 3 | Fill in username with `tomsmith` | |
| 4 | Fill in password with `SuperSecretPassword!` | |
| 5 | Click on Login button | |
| 6 | Verify home page appears with message "You logged into a secure area!" | Home page appears with message "You logged into a secure area!" |

Tags: ui

### TC02 · `ui` · covers n/a · 🟡 Medium · Exception
**Verify that Form Authentication - Login fail with invalid credentials**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/login | |
| 3 | Fill in username with `toms` (invalid) | |
| 4 | Fill in password with `SuperSecretPassword!` | |
| 5 | Click on Login button | |
| 6 | Verify error flash message appears (verify exact message by testing manually first) | Error flash message appears (exact text not given in the source list) |

Tags: ui, needs-verify

### TC03 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Checkboxes - Check to a box**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/checkboxes | |
| 3 | Check on checkbox 1 | |
| 4 | Verify checkbox 1 is checked | Checkbox 1 is checked |
| 5 | Check on checkbox 2 | |
| 6 | Verify checkbox 2 is checked | Checkbox 2 is checked |

Tags: ui

### TC04 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Dropdown - Select single option**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/dropdown | |
| 3 | Select "Option 1" | |
| 4 | Verify "Option 1" is selected | "Option 1" is selected |

Tags: ui

### TC05 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Dropdown - Select multiple options**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://output.jsbin.com/osebed/2 | |
| 3 | Select "apple" and "banana" from #fruits | |
| 4 | Verify both "Apple" and "Banana" are selected | Both "Apple" and "Banana" are selected |

Tags: ui

### TC06 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Hyperlink - Status codes navigation**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/status_codes | |
| 3 | Click on "200" | |
| 4 | Verify "200 status code" page appears | "200 status code" page appears |
| 5 | Click on "here" | |
| 6 | Click on "301" | |
| 7 | Verify "301 status code" page appears | "301 status code" page appears |
| 8 | Click on "here" | |
| 9 | Click on "404" | |
| 10 | Verify "404 status code" page appears | "404 status code" page appears |
| 11 | Click on "here" | |
| 12 | Click on "500" | |
| 13 | Verify "500 status code" page appears | "500 status code" page appears |
| 14 | Click on "here" | |

Tags: ui

### TC07 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Upload a file**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/upload | |
| 3 | Attach the file download/bb.txt to the file input | |
| 4 | Click on Upload button | |
| 5 | Verify uploaded files list contains "bb.txt" | Uploaded files list contains "bb.txt" |

Tags: ui

### TC08 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Web Table - Validate largest due person from a table**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/tables | |
| 3 | Focus on #table1 | |
| 4 | Extract all rows (firstName, lastName, due amount) | |
| 5 | Find the person with the largest due amount | |
| 6 | Verify the person's full name matches the value shown on the page | The person's full name matches the value shown on the page |

Tags: ui

### TC09 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Drag & Drop columns**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/drag_and_drop | |
| 3 | Drag #column-a onto #column-b | |
| 4 | Verify #column-a now shows text "B" | #column-a shows text "B" |

Tags: ui

### TC10 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Horizontal Slider - Set value to 3.5**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/horizontal_slider | |
| 3 | Read current slider value from #range | |
| 4 | Press ArrowRight repeatedly until value reaches 3.5 | |
| 5 | Verify slider value equals 3.5 | Slider value equals 3.5 |

Tags: ui

### TC11 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Right click - Context menu**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/context_menu | |
| 3 | Right click on #hot-spot | |
| 4 | Verify alert message "You selected a context menu" | Alert message is "You selected a context menu" |
| 5 | Dismiss the alert | |

Tags: ui

### TC12 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Download a single file**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/download | |
| 3 | Click on link "Jpeg_with_exif.jpeg" | |
| 4 | Save downloaded file to download/Jpeg_with_exif.jpeg | |
| 5 | Verify file exists on local disk | File download/Jpeg_with_exif.jpeg exists on local disk |

Tags: ui

### TC13 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Download multiple files**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/download | |
| 3 | For each filename in ["doc.txt", "bb.txt"]: | |
| 3.1 | Click on the link with that filename | |
| 3.2 | Save downloaded file to download/<filename> | |
| 3.3 | Verify file exists on local disk | Each file download/<filename> exists on local disk |

Tags: ui

### TC14 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Detect broken images**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/broken_images | |
| 3 | Get all <img> elements on the page | |
| 4 | For each image, read its src attribute | |
| 5 | Send HTTP GET request to https://the-internet.herokuapp.com/<src> | |
| 6 | Verify each response returns status code 200 | Each response returns status code 200 |

Tags: ui
