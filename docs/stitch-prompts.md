# Google Stitch prompts — MakeMyHome V1

Paste these into the Stitch project **"Themed Sign In Page"** so every screen reuses the same
design system (theme, colours, fonts). One prompt = one responsive screen (desktop + mobile).
Labels follow the PRD V1.1 and the User Guide. Order = build order.

Status (21 Nov 2026):
- Built in code: Sign In.
- Designed in Stitch, waiting to be built: 1 Create Account, 2 Forgot Password, 4 Create Your Home Project,
  5 Accept Invitation, 6 Dashboard, 7 Expenses, 8 Add Expense, 9 Expense Details, 10 Materials,
  11 Material Purchase History, 13 Construction Progress, 14 Stage Details, 15 Daily Updates.
- Not designed yet (paste these prompts next time): 3 Reset Password, 12 Add Material Purchase,
  16 Add Daily Update, 17 Timeline, 18 People & Professionals, 19 Add / View Professional,
  20 Design Gallery, 21 Design Details & Comments, 22 Photos & Documents, 23 + 24 Project Settings,
  25 Recently Deleted.

---

## 1. Create Account

Using this project's existing design system exactly as it is (same theme, colours, fonts and layout style as the sign-in screen), design the "Create account" screen for MakeMyHome, a home construction diary and money tracker. Keep the same split card as sign-in: form on the left, photo panel on the right (photo panel hidden on mobile). Fields: Full name, Email address, Password (at least 8 characters, with show/hide). Primary button "Create Account", divider "Or continue with", button "Continue with Google". Tabs at top: "Sign In" / "Create Account" (active). Responsive, mobile first, fits one screen without scrolling.

## 2. Forgot Password

Using this project's existing design system exactly as it is, design the "Forgot password" screen for MakeMyHome in the same card style as sign-in. Heading "Forgot your password?", short text "Enter your email and we'll send you a reset link. The link works for 1 hour." Field: Email address. Button "Send reset link". Link "Back to sign in". Also show the success state below as a second card: "Check your email — if an account exists for this email, a reset link is on its way." Responsive, mobile first, one screen, no scrolling.

## 3. Reset Password

Using this project's existing design system exactly as it is, design the "Set a new password" screen for MakeMyHome in the same card style as sign-in. Fields: New password and Confirm new password (at least 8 characters, show/hide). Button "Save new password". Small note "This link can be used once and expires after 1 hour." Show an error state example for an expired link with a button "Send a new link". Responsive, mobile first, one screen, no scrolling.

## 4. Create Your Home Project

Using this project's existing design system exactly as it is, design the first-time "Create your home project" screen for MakeMyHome, shown right after sign-up. Heading "Let's set up your home". Fields: Home name (example "Our Home") and Address (optional, example "Limbodi, Indore"). Button "Create". Below, a small card "We'll set up the basics for you" listing: 12 construction stages from Plot Purchased to Completion & Move-in, a room called Whole House, and You added as a family member (Self). Responsive, mobile first, one screen, no scrolling.

## 5. Accept Invitation

Using this project's existing design system exactly as it is, design the "Accept invitation" screen for MakeMyHome. Card text: "Rahul Sharma invited you to join Our Home", invited email "amit@example.com", "Invitation valid until 24 Nov 2026". Primary button "Accept & join", secondary "Sign in with a different account". Note: "Sign in with the same email address the invitation was sent to." Also show an expired state: "This invitation has expired — ask the owner to send a new one." Responsive, mobile first, one screen.

## 6. Dashboard

Using this project's existing design system exactly as it is, design the Dashboard for MakeMyHome, the first screen after sign-in. Desktop: left sidebar with the logo and navigation — Dashboard, Expenses, Materials, People & Professionals, Construction Progress, Daily Updates, Timeline, Design Gallery, Photos & Documents, Project Settings. Mobile: bottom bar with Home, Expenses, Progress, Updates, More. Cards: House photo with Total invested ₹42,50,000; Spending groups (Plot ₹16,00,000, Construction ₹23,00,000, Finishing ₹3,50,000); Budget (spent, budget, remaining per category); Family contributions (Ramesh – Father ₹30,00,000, Rahul – Self ₹10,00,000, Priya – Spouse ₹2,50,000); Overall progress 42%; Stage progress with Current stage "Roof Slab"; Latest update (17 Nov 2026, 6 workers, photo, Tomorrow: Hall ceiling plaster); Recent activity (last 10, e.g. "Cement purchased — 10 Bags, ₹4,500"). Quick buttons: + Expense, + Material, + Daily Update. Indian rupee format.

## 7. Expenses List

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Expenses screen for MakeMyHome. Top: total spent ₹42,50,000 and expense record count 312. Search box and filters: Type (All, Quick expense, Material purchase), Category (Land / Plot, Registry, Construction, Electrical, Plumbing, Interior, Finishing, Miscellaneous), Payment made by, Date range. List grouped by date; each row shows Expense title, category, payment method, payment made by, amount and a receipt icon — examples: Gate installation ₹25,000 UPI Ramesh; Registry charges ₹1,20,000; Cement 10 Bags ₹4,500 (Material badge); Contractor payment – plaster work ₹25,000. Button "+ Add Expense" (floating button on mobile). Header stays fixed, only the list scrolls.

## 8. Add Expense (Quick Expense Entry)

Using this project's existing design system, design the "Add Expense" form for MakeMyHome (desktop: right-side panel over the Expenses list; mobile: full-screen sheet with a sticky Save button). Fields: Expense title*, Description / reason*, Date* (today by default), Amount* (₹), Category* (chips + "Add category"), Payment method* (chips: Cash, UPI, Bank Transfer, Cheque, Other), Payment made by* (family members), Requested by (optional), Receipt / bill photo (optional upload). Small hint "Your last choices are remembered". Buttons "Save" and "Cancel". Fit one screen without scrolling on desktop.

## 9. Expense Details

Using this project's existing design system, design the Expense details view for MakeMyHome. Show amount ₹25,000 large, title "Gate installation", category chip Construction, Description "Main gate fitting with welding", Date 17 Nov 2026, Payment method UPI, Payment made by Ramesh (Father), Requested by Rahul (Self), receipt photo preview, and "Added by Rahul on 17 Nov 2026". Actions: Edit, Repeat (copy as new entry), Delete (moves to Recently Deleted). Responsive: panel on desktop, full screen on mobile.

## 10. Materials Overview

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Materials screen for MakeMyHome. Show one card or row per material with Total quantity, Total spent and number of purchases: Cement 250 Bags ₹1,00,000 (18 purchases); Gitti 12 Trucks ₹72,000; Sand / Ret 8 Trucks ₹48,000; Steel / Loha 1,200 KG ₹85,000; Bricks / Eent 15,000 Pieces ₹1,20,000. Search box. Clicking a material opens its purchase history. Button "+ Add Purchase". No stock or remaining quantity.

## 11. Material Purchase History

Using this project's existing design system, design the purchase history screen for one material (Cement) in MakeMyHome. Summary: Total quantity 250 Bags, Total amount spent ₹1,00,000, Number of purchases 18. Brand-wise summary: UltraTech 120 Bags ₹49,000; Mycem 100 Bags ₹39,000; Not specified 30 Bags ₹12,000. Purchases table (newest first): Date, Brand, Quantity, Amount — 20 Nov Not specified 10 Bags ₹4,000; 18 Nov Mycem 4 Bags ₹1,600; 17 Nov UltraTech 2 Bags ₹800 — each with a "Repeat" action. Back link to Materials. On mobile the table becomes stacked rows.

## 12. Add Material Purchase (Detailed Material Purchase Entry)

Using this project's existing design system, design the "Add Material Purchase" form for MakeMyHome (desktop: right-side panel; mobile: full-screen sheet with sticky Save). Fields: Material* (chips: Cement, Sand / Ret, Gitti, Steel / Loha, Bricks / Eent, Tiles, Pipes, Paint, + Add material), Purchase date*, Quantity* and Unit* (pre-filled, e.g. Bags; options Bags, KG, Tonnes, Trucks, Trolley, Pieces, Feet, Sq Ft, Litres), Brand / company (optional), Material amount*, Transportation (Included in material price / Charged separately / No transportation charge), Transportation amount (shown only when charged separately), live Total line "Total ₹4,500", Payment method*, Payment made by*, Requested by (optional), Description / purpose (optional), Bill / receipt photo (optional). Buttons Save and Cancel.

## 13. Construction Progress

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Construction Progress screen for MakeMyHome. Top: Overall progress 42% and Current stage "Roof Slab". List of 12 stages in order with progress bar, percent and status (Not Started, In Progress, Completed): Plot Purchased 100%, Registry Completed 100%, House Planning & Map 100%, Foundation 100%, Plinth 100%, Walls / Brickwork 100%, Roof Slab 60%, Electrical & Plumbing 0%, Plastering & Flooring 0%, Doors, Windows & Finishing 0%, Interior Work 0%, Completion & Move-in 0%. Stages without tasks show a "Mark completed" switch. Buttons "+ Add stage" and "Rooms" (manage rooms: Whole House, Bedroom 1, Bedroom 2, Kitchen, Hall, Bathroom).

## 14. Stage Details (Rooms & Tasks)

Using this project's existing design system, design the stage details screen "Plastering & Flooring – 50%" for MakeMyHome. Rooms as expandable sections with their own progress: Bedroom 1 75% — Wall plaster (Completed, 17 Nov 2026, 2 photos), Ceiling plaster (In Progress); Kitchen 50% — Wall plaster (Completed), Ceiling plaster (Not Started); Hall 0%; Whole House. Each task has a status control Not Started / In Progress / Completed, an "Optional" badge where applicable, and opens a task panel with Completion date, Remarks and Completion photos. Button "+ Add Task" (Room, Task name, Optional toggle). Back link to Construction Progress.

## 15. Daily Updates List

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Daily Updates screen for MakeMyHome. Month selector at top. One card per date (newest first) showing Update date, Workers present, number of work entries, first photo, the work lines and Tomorrow's planned work — example: 17 Nov 2026 · 6 workers · Bedroom 1: wall plaster completed; Kitchen: electrical pipe installation in progress; Hall: brickwork completed · Tomorrow: Hall ceiling plaster. Button "+ Add Update" (floating on mobile). Only one update per date.

## 16. Add Daily Update

Using this project's existing design system, design the "Add Daily Update" form for MakeMyHome (desktop: right-side panel; mobile: full-screen sheet with sticky Save). Fields: Update date* (today), Workers present* (number with − / + buttons), Work entries* — each entry has Room / Area and Work description, plus an optional "Link to task" with new status chips In Progress / Completed; button "+ Add another area". Then Photos (optional upload), Tomorrow's planned work (optional), Problems or remarks (optional). Buttons Save and Cancel. Note: "Linked tasks are updated automatically."

## 17. Timeline

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Timeline screen for MakeMyHome: the full history of the home, newest first, grouped by day. Date range filter at top and type filter chips (Expenses, Material purchases, Daily updates, Completed tasks & stages, Design decisions, New contacts). Example day "17 Nov 2026": "Cement purchased — 10 Bags, ₹4,500" by Rahul; "Daily update — 3 areas, 6 workers"; "Task completed — Bedroom 1 wall plaster"; "Design selected — Front elevation option 2". Each item has an icon and opens the original record.

## 18. People & Professionals

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the People & Professionals screen for MakeMyHome — a contact directory. Search by name or profession, filter chips by profession (Thekedar / Contractor, Mistri / Mason, Plumber, Electrician, Painter, Carpenter, Welder, Architect, Engineer, Other) and Active / Inactive. Cards with profile photo or initial, Full name, Profession, Mobile number with a call button, and status — Suresh Kumar, Mistri / Mason, 98765 43210, Active; Rakesh Verma, Plumber, Active; Anil Sharma, Electrician, Inactive. Button "+ Add Professional". Contact details only — no payments or attendance.

## 19. Add / View Professional

Using this project's existing design system, design the professional profile and "Add Professional" form for MakeMyHome (desktop: right-side panel; mobile: full screen). Form fields: Full name*, Profession* (chips + add custom profession), Mobile number*, Alternate phone number, Address, Experience (e.g. 12 years), Profile photo, Description / Notes, Status Active / Inactive. Also show the profile view: photo, name, profession, call buttons, address, experience, notes, and actions Edit, Mark Inactive, Delete.

## 20. Design Gallery

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Design Gallery screen for MakeMyHome for saving design ideas: exterior designs, bedroom interiors, kitchen designs, bathrooms, flooring, paint colours, doors and windows. Status filter tabs: All, Saved, Selected, Rejected, plus an Area filter. Image grid; each card shows the image, title, status badge and comment count — e.g. "Front elevation option 2" Selected, 3 comments; "Kitchen in sage green" Saved; "Wooden flooring" Rejected. Button "+ Add Design" (upload image, title, description, area, status).

## 21. Design Details & Comments

Using this project's existing design system, design the design details screen for MakeMyHome. Large image, title "Front elevation option 2", area Exterior, description "Grey and white with wooden panels", and a status control Saved / Selected / Rejected. Comments & feedback thread with author name, time and text — e.g. Priya: "We should try a lighter shade." — with a comment box "Add a comment" and a delete option only on your own comments. Actions: Edit, Delete. Responsive: image left and comments right on desktop, stacked on mobile.

## 22. Photos & Documents

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Photos & Documents screen for MakeMyHome. Folder tiles with counts: Plot, Registry, Maps & Plans, Construction, Bills, Electrical & Plumbing, Interior, Design, Other. Selected folder shows a grid of files: photo thumbnails and PDF cards with file name, size, date, uploaded by, and a label for linked records (e.g. "From expense: Cement – 10 Bags"). Filter Photos / PDFs. Button "Upload" with note "Photos (JPG, PNG, WEBP, HEIC) up to 10 MB, PDF up to 25 MB". Tip card: "Photograph wiring and pipes before walls are plastered."

## 23. Project Settings — Project, Family & Members

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design Project Settings for MakeMyHome with a settings menu: Project details, Family Members, Members, Budgets, Categories, Materials, Professions, Stage Weights, Recently Deleted. Show these sections: Project details (Home name, Address, House photo); Family Members (Rahul – Self, Ramesh – Father, Priya – Spouse, with Add, Edit, Remove, and note "A family member used in an expense cannot be removed"); Members (Rahul Sharma – Owner, Amit – Member, button "Invite" by email, pending invitation "brother@example.com – expires in 7 days" with Cancel; owner only can invite or remove). Mobile: the menu becomes a list that opens each section.

## 24. Project Settings — Budgets, Lists & Stage Weights

Using this project's existing design system and the same settings layout, design the remaining Project Settings sections for MakeMyHome: Budgets (optional budget per expense category with spent and remaining, e.g. Construction ₹25,00,000 budget, ₹18,00,000 spent); Categories (predefined list + custom "Borewell", Add category); Materials (custom material "White Cement" with usual unit Bags, Add material); Professions (custom professions, Add profession); Stage Weights (12 stages with a number field 0–100 each, e.g. Roof Slab 15, Foundation 10, showing total, Save).

## 25. Recently Deleted

Using this project's existing design system and the same sidebar/bottom bar as the Dashboard, design the Recently Deleted screen for MakeMyHome. Filter chips by type: Expenses, Daily updates, Professionals, Designs, Files, Tasks, Stages, Rooms. List rows show type icon, title, deleted date and deleted by — e.g. "Cement – 10 Bags, ₹4,500 · Expense · deleted 18 Nov 2026 by Rahul" — with a "Restore" button. Note at top: "Deleted records are not erased. Restore them with one tap." Show one row with a disabled restore and message "A daily update already exists for this date."
