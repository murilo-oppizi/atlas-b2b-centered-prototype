# Atlas B2B · centered chat prototype

The same prototype as [atlas-b2b-prototype](https://github.com/murilo-oppizi/atlas-b2b-prototype)
(same engine, components, tokens, dark mode and screens), with a different layout for the conversation:

- **One centered column.** The conversation is 720px wide in the middle of the page, not a column on the left.
- **The plan is a card in the thread.** When the questions are answered, Atlas puts the plan in a card,
  "Build this audience?", at the end of the conversation: what is searched, the estimate, the cost and
  a spending limit, with "Cancel" and "Build for up to 750 tokens".
- **The build happens in the thread.** Plan, Build and Your audience are three steps in a line, over a card
  at the end of the conversation: Find people and Match homes while it runs, then the audience itself.
- **The ops side is in Core.** "Ops in Core" on the strip shows the same conversation from Oppizi's side:
  the audiences built for clients, the live log, the evidence for each person, and delivery to a client.

Everything below describes the shared prototype; where it says the chat is "on the left", read "in the centre".

A clickable prototype of **Atlas B2B** in Oppizi OS: a client describes the people they want to
reach in a conversation, approves the tokens, watches the audience being built, then adjusts it
in Audiences and hands it to the Campaign Builder.

It is a design prototype, not production code: there is no backend and every name, company and
figure is invented. The flow, the wording and the numbers are JP's playable prototype of
3 Dec 2026 ("Atlas B2B · playable"), client side first, rebuilt with the components and tokens
of the Oppizi Component Library and the Tabler icons the library uses.

## Run it

You need Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the address the terminal prints (usually http://localhost:5173).

## What to try

- **The strip at the top** is not part of the product. "Client in OS" and "Ops in Core" switch sides;
  its menus jump to each state, "Restart" starts again, and its red button does the next natural click,
  so the whole story can be played by pressing it again and again.

### Client in OS

- **Start**: type anything, pick one of the three examples, or press Enter on the empty field.
  Whatever is typed, the conversation follows one example; a note says so the first time.
- **Conversation**: each answer is typed in advance; Enter or the send button sends it. On the third question a
  CSV is attached: the "I have no list" suggestion above the field takes the other branch, where Atlas finds the companies.
  A real file can be attached with the paperclip in the field, or dropped on the conversation, with any message.
- **Final go**: the plan card. Move the spending limit, or "Cancel" and send "Only VPs and C-level." to get the
  smaller audience (258 people). "Build for up to 750 tokens" starts the build.
- **Loading**: the token balance in the header goes down while people are found, then homes are matched.
  "Audiences" in the sidebar shows the audience in progress. "Skip the wait" in the strip ends it.
- **Preparing**: the end of the build, held so it can be looked at: "Preparing your audience", with the
  people found and the home match; "Next" finishes it.
- **Ready**: the "Your audience" step: the audience's name, "Saved in Audiences", "Open audience" and its figures.
- **Interruptions** (Build flow menu): not enough tokens, leaving during the build, stopping it, running out of
  tokens midway, and the spending limit reached, where the limit can be raised or the people found kept.
- **Audience**: rename it, filter by where the letter goes, search, tick people and remove them, undo.
  "Edit with Atlas" opens the chat beside it; try "Remove the communications people.", "Only VPs
  and C-level.", "Put everyone back." or "Home only". The menu also has adding people to an audience and
  the warnings for a low home match and for many letters to one address.
- **Create campaign**: the hand-off to the Campaign Builder, which is outside this prototype.
- **First audience free**: the free first build, from the Audiences list to the ready audience.
- **Errors**: a file that cannot be read, a build that cannot start or fails midway, and nobody found.
- **File upload**: an uploaded list, before and after its addresses are verified.
- **Not enough tokens**: the plan card offers to buy tokens; the tokens dialog adds 5,000.
- **Account** (header): "Oppizi · our own account" shows tokens at cost and no invoice.
- **Moon icon** (header) switches between light and dark mode.

### Ops in Core

- **Audiences**: every Atlas B2B audience, built by Oppizi or by a client, with its client, who created it,
  its status, people, home match and provider spend. "Clients" lists the organizations with Atlas B2B, and
  "Add a client" enables it for another one.
- **Start** and **Final go**: the same conversation; the plan card shows the cost to Oppizi and a budget cap.
  No client is picked yet.
- **Live log**: every call to every source as the build runs; "Budget cap reached" stops it at the cap.
- **Audience**: the summary, the log and the people. Open a person to see their evidence, and a source to see
  what it answered. "Download people" and "Download log" export them.
- **Deliver**: pick the client and the name it gets; delivering charges the client 1 token per person found,
  and cannot be done when their balance is short. Once delivered, the header says to whom, and the "⋮" menu
  can deliver it to another client.
- **An audience a client built** ("Built by client") can be opened and read, not delivered, renamed or deleted.

## What comes from JP's prototype and what the library changed

| Part | Status |
| --- | --- |
| Flow, states, sentences, people, figures, timings | JP's, with one addition to the conversation: a fifth question, where the letters go (see Conversation below). The rules are ported in `src/lib/atlas.ts` |
| Ops side | Back, as "Ops in Core" on the strip. JP's file had "Ops in OS" (live log, sources, budget cap, deliver); here it sits in Core, with the list of audiences and clients, and the client is picked at delivery rather than before the conversation |
| Name | "Client in Core" in JP's file is "Client in OS" here |
| Font, icons, colours | Inter, Tabler icons and the library's tokens, in place of Figtree, JP's own icons and his navy and red. Where JP used navy as a strong neutral (a done step, a matched square) this uses surface/foreground |
| Text sizes | The library's scale. Chat text is 14px (the Bubble's size) where JP has 16px; the heaviest weight is semibold where JP has 800 |
| Motion | One scale for everything that moves, where JP's prototype has almost no motion. Four durations by purpose: fast 150ms (a control answers: hover, focus, press), base 200ms (something small moves or something leaves: the tab's face, the radio's dot, a menu, a row going), slow 350ms (something arrives or the layout changes: a message, a row, a card folding, a panel opening), slower 700ms (the step card coming into focus, a figure counting to a new value). Three curves: the standard one for controls, "enter" for what arrives or moves, "exit" for what leaves. They are tokens in `src/index.css` (`--motion-*`, classes `duration-fast/base/slow`, `ease-enter/exit`) and in `src/lib/motion.ts` for script. Off the scale on purpose: what loops while Atlas works, words being written, the first count of a figure (1.5s), the plan's highlight (3.2s) and the matching grid |
| Sidebar | The Oppizi OS sidebar as drawn in the "Oppizi Sidebar" frame of the Organizations and Teams Figma file: its sections, items, Tabler icons, the two expandable groups (Direct Mail, Flyering) and Settings in a footer of its own. JP's sidebar had the same sections with other icons and no sub-items under the channels. One addition: "Atlas B2B" is a Sub-item under "Audiences", where JP puts it, drawn as the library draws a sub-item (text only, 36px in, grey when current). In Figma "Audiences" is a plain item, and an expandable item is never a page itself; here it is both, so it keeps the plain item's selected fill and always shows its sub-item |
| Header | The library's Oppizi Header. The token balance is added as an Outline button, size sm: the library's header has no balance. The account switcher is the header's organization switcher, with JP's flag in place of the monogram and the name in normal case instead of capitals. The avatar shows initials |
| Start screen | JP's layout. The field with its footer is not a library component (Input Group has no multi-line variant with a footer): it is built from the Input's tokens. JP's "Enter" hint and his "Nothing runs or spends until you confirm." note under the field are removed. The three ideas are Item (Outline) with Item Media (Brand), under a labelled Separator, "Or start from an example", which JP's screen does not have; they carry shadow/sm, the field's shadow, and rise to shadow/md on hover, as JP's cards lift, where the library's Item fills with neutral/accent. The animated bird is JP's, in the library's primary token, on a tile with the Oppizi AI ring and gradient. Sending the first message is not a cut, as it is in JP's: the start screen fades and lifts in a fifth of a second, then the conversation fades in (0.35s). Nothing travels across the screen, so the eye stays on the message in the thread |
| Conversation | The library's Bubble: Muted, Align=End for the client's messages (the library suggests Default, the primary fill, for a person's own messages; grey is JP's choice and ours); Ghost, plain text, for Atlas. "Confirmed" and "Cancelled" are Markers (JP: "Allowed" and "Denied"). The CSV is an Attachment, size Xs. The thread has the Message Scroller's 24px between rows. Hovering a message shows when it was sent ("2 minutes ago") under it, which JP's thread does not have. Markers that follow a message sit 36px under it, not 24, so the time has 16px before the first Marker. Atlas's answers are written out word by word as they arrive (about 22 words a second), and the go card waits for the sentence above it; after a jump on the strip the conversation is simply there. JP's answers appear whole, after "Atlas is writing…", which is "Thinking..." here. JP's messages have the same split, at 16px. While the audience is built the conversation follows the steps on the right, as a list of the library's Markers, the same line as "Confirmed · up to 750 tokens": the step that is running has a spinner and its live count ("Finding people · 26 of 50 companies", then "Matching homes · 82 of 612 checked"), and when it ends its line stays with a check ("Found 612 people at 50 companies", "Homes matched · 210 of 612 at home"), so the history of the build remains in the thread. In JP's prototype the conversation says nothing between the go and the audience. The field has two buttons on its own line, on the right: "Attach a file", a Ghost icon button with a paperclip, and Send, the same size (28px in the conversation, 32px on the first screen). The attach button never leaves the field: it is there with the plan on the table, while the audience is built, once it is ready, and in the chat beside the audience. A file sent at those moments is shown in the thread and Atlas says it has it; in this prototype it does not change the plan or the audience. The attach button is there from the first screen to the go card, since a client may send their list with any message, not only when Atlas asks for it; it opens the file picker. When a list comes early Atlas says it has it and does not ask for one later. JP's field has no attach button: a file can only be dropped, and only at the question about the list. The conversation field had no Send button either; Enter still sends.. The thread follows its last message only while the reader is at its end: scrolled up to read, they are left there and a "Latest" button brings them back. One question is added to JP's four: once the two company names are confirmed, Atlas asks where the letter goes when it is not certain of someone's home, to their office or nowhere ("Send it to their office." is typed in advance, and "Home only" is a button above the field). JP's conversation does not ask: it states "home, otherwise office" in the plan and leaves the choice to the audience page. The answer is carried through: Atlas's plan sentence, the Letters row, the third item of the go card, and the audience, which opens on "Home only" with its letters counted that way when that was the answer |
| Reply field | The Input's shell, with the attach and Send buttons on their own line on the right. Enter sends too |
| Go card | Card, size Sm, at the end of the thread. JP's card is a question with the cost in it, three label-value lines and "Deny" / "Allow". Here the card holds everything the client agrees to: "Build this audience?", then two panels side by side. "Estimated audience" has the estimate ("~620 people") and three rows, each an icon in a muted tile with a short title and a line under it: the companies and the country, the levels and departments, and where the letter goes; a row with more than fits on its line opens in place, its text carrying on after a comma. "Estimated cost" has the cost ("~620 tokens", "1 token per person found") and the spending limit, a slider. The footer has "Cancel" and "Build for up to 750 tokens", which carries the limit where the client commits to it. With too few tokens the card is about the cost: "Insufficient token balance", the balance, the cost and a bar where what is missing is a dashed red outline. On the first, free audience the cost panel reads "No tokens used". Once answered, the card folds away under the "Confirmed" line that records the answer |
| Plan and steps | Once the go is given, three steps, Plan, Build and Your audience, sit in a line over a card at the end of the thread; a step already reached is a button that shows its view again. Built from tokens; the library has no stepper |
| Matching while loading | The Build card has a header with its state ("Building your audience", "Build paused", "Preparing your audience") and the tokens used, over two panels: "Find people", the people found so far over a bar of the companies searched, with "Show companies"; and "Match homes", the home match over a bar of the people checked, with how many letters go home, to the office or nowhere. "Your audience" is the audience's name, "Saved in Audiences" and "Open audience", over three figures: people, home match and cities |
| Audiences list | The real Audiences page, as drawn in the ["Audiences page" frame](https://www.figma.com/design/HHWa5l94hEbdBWv1GSEsq1/Oppizi-Platform-Redesign?node-id=5816-83968) of the Oppizi Platform Redesign file and built in oppizi-platform-next (`app/dashboard/[clientId]/audience`): the page header, the "Need to buy an audience list?" Item, and the "Your audiences" Card with its split button, search, source filter, bulk actions and table (Name, Source, Recipients, Updated at, Creation date, Actions). JP's list was a plain table with text links. Atlas B2B adds three things to the real page: a "Build with Atlas B2B" button in the style of the header's "Ask AI Assistant" button to the left of the split button (and the same entry in its menu), "Atlas B2B" as a source, and the audience's own row, there from the moment it starts building (a "Processing" badge with JP's percentage). The other rows are JP's four CSV audiences; what they open is outside the prototype |
| Audience page | The page opens without Atlas beside it, so the people have the whole width; to the left of "Create campaign" is the library's Button Group, Outline: the save state and, after a separator, a chevron whose menu holds "Edit audience with Atlas", which opens the chat on the left; the chat has a header of its own, "Edit with Atlas" with an X on the right over a line, and the X or the same menu closes it (JP has the chat always open beside the audience). A back button above the name, Radio Group (Type=Box) for where letters go, Tabs for where the letter goes, Input Group for the search, Checkbox and Table. The default choice, "Home, otherwise office", is the first box, and the search sits on the left with the Tabs on the right (JP has "Home only" first). JP's filter was a row of chips for the level (Directors, VPs, C-level); here the Tabs filter by where the letter goes (All, Home, Office, No letter), each with its count, because titles vary with what was searched and the destination is known for everyone. The audience is saved as soon as it is built. To the right of its name, on the same line, the first half of the Button Group says "Audience saved" with a green check and does nothing, and beside the group is a primary "Create campaign" button with the send icon; its Tooltip reads "Use this audience in a new campaign". After any change the first half becomes an Outline "Save changes"; "Create campaign" stays the only primary button, in the same place, and then saves the audience too, as its Tooltip says. JP's page saves by itself and has "Create campaign" as its one main button. Atlas is on the left of the audience and its thread continues the conversation that built it, so the chat stays where it was and what is made is always on the right; JP puts the chat on the right here, with a new empty thread, which swaps the two sides when the audience is ready. The chat column is 480px wide while the audience is described and built and 440px beside the audience page, and the right side takes the rest: steps and plan side by side during the conversation, the steps with the matching bar while it builds, then the audience. JP's conversation is the wide centre column with a narrow panel beside it, and the widths change at each stage. The table has one "Company" column, with the company's location as a smaller second line, where JP has two columns. Under the table, the count is on the left and "Show more" is an Outline button, size Sm, on the right; JP's line there also says that no phone, email or address is shown, which is left out here. The preparing moment is not a screen of its own: it is the last line of the Progress panel (see "Matching while loading"), followed by a ready state from which the client opens the audience. Then the page fades in, once and whole, and its numbers are still: they were counted up a moment before, on the "Your audience" card, which is where the client first learns them (JP's page had no motion; an earlier version here counted them up again on this page and dealt the rows out one at a time). The numbers move when the audience changes instead: after a change asked of Atlas, a removal by hand or an undo, the figures in the cards and the tabs count from the old value to the new one, the people who left fade from the table, the rows that stay slide to their new place and the people who came back fade in. With "Home only" the Office tab becomes "Left out", as its rows say, and Atlas's answer counts those people as getting no letter. JP's prototype goes from the loading straight to the page. Each fact is said once: four Cards, label on top and the number under it (People, Companies, Home match rate, Letters to send, the last one following the choice under it); the split between home, office and no letter is the counts on the tabs; the two choices explain what happens to unmatched people and carry no number; and the line under the name only says who made it, for which account and when: "Created by Jamie Rivera at Northwind Audio · Dec 16, 2026, 11:20 AM". JP's line there strings all the counts together with dots, and repeats them in the figures and the choices. JP sets them as plain numbers with the label under. Above the name is a muted 14px link with a left arrow, "Back to audiences", flush with the name's left edge and 8px over it: the back link of the White-label file ([Back A](https://www.figma.com/design/GhaqbZn3ZwyVpk81ku6IBp/White-label?node-id=2082-113379) in [Back navigation alternatives](https://www.figma.com/design/GhaqbZn3ZwyVpk81ku6IBp/White-label?node-id=2082-113378)). It replaces the breadcrumb, which repeated the audience name right over the name itself. JP has a breadcrumb there.. Opening or closing Atlas does not make the page jump: the panel slides in from the left in 0.35s and the audience gives way at the same pace. The white face of the active tab slides from tab to tab and takes each one's width, and the dot of the two choice cards grows in and shrinks out, both in 0.2s |
| Table | The library's: 40px header on neutral/muted, 52px rows, 8px between cells; the first and last cells keep 16px from the border, as the library's own tables do. The library has no selected row: a ticked row keeps the hover fill |
| "Letter goes to" | Home is Badge Success/Subtle and Office is Badge Outline. JP's Home was a solid navy pill, and the library has no neutral solid badge: Secondary was tried and read the same as Outline |
| Links in sentences and table cells | The library's underlined-md text style ("Open", "Undo the last change") |
| Dialogs | The library's Dialog, 540 wide, with Progress while the Campaign Builder "opens". They do not block the strip, so the presenter can keep going |
| Toasts | The library's Sonner, top right, with a title and a line under it. JP's were one dark line at the bottom |
| The strip | JP's, restyled with the library's dark tokens (it stays dark in light mode) |
| Dark mode | Added; it comes from the tokens. JP's file has no dark mode |

## Where things are

- `src/lib/atlas.ts`: every person, sentence and figure, the rules, and the engine that runs
  the conversation and the loading.
- `src/App.tsx`: the page and which screen shows.
- `src/components/atlas/`: the start screen, the conversation, the plan card, the build card,
  the audience page, the audiences list, the uploaded list and the dialogs.
- `src/lib/ops.ts`: the ops side: its people, evidence, log, clients and the engine of the Core pages.
- `src/components/ops/`: the Core pages: the audiences and clients lists, the plan card, the audience page and the dialogs.
- `src/components/shell/`: the OS and Core sidebars and the header.
- `src/components/ui/`: the library's components, styled from the Figma file.
- `src/components/prototype-strip.tsx`: the strip at the top.
- `src/oppizi-tokens.css`: the Oppizi design tokens, copied unchanged from the component library.
