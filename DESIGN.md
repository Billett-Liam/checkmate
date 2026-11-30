---
name: Checkmate
description: A student's highlighted draft, from the landing page to the report.
colors:
  blue: "#1d3fbb"
  blue-dark: "#152f8f"
  blue-wash: "#e6ebfb"
  yellow: "#ffe83d"
  pink: "#ffb0d0"
  red: "#b3152b"
  red-wash: "#ffe9ec"
  green: "#17663c"
  green-wash: "#e2f5e9"
  ink: "#14203b"
  ink-soft: "#4a5670"
  page: "#ffffff"
  desk: "#eef2f6"
  rule: "#cfd7e2"
  field-border: "#77839a"
typography:
  display:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(38px, 6vw, 72px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(32px, 4.6vw, 54px)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  score:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "'tnum' 1"
  page-title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.15
  lede:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  sentence:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.2
  hint:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  square: "0px"
  control: "4px"
spacing:
  label-gap: "6px"
  control-gap: "12px"
  stack: "16px"
  gutter: "20px"
  page-head: "28px"
  app-top: "32px"
  section: "clamp(64px, 9vw, 112px)"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.page}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.blue-dark}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-secondary-hover:
    backgroundColor: "{colors.blue-wash}"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.red}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-danger-hover:
    backgroundColor: "{colors.red-wash}"
  button-disabled:
    backgroundColor: "{colors.desk}"
    textColor: "{colors.ink-soft}"
  input:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  input-disabled:
    backgroundColor: "{colors.desk}"
    textColor: "{colors.ink-soft}"
  mark-likely:
    backgroundColor: "{colors.pink}"
    padding: "0.08em 0.12em"
  mark-possible:
    backgroundColor: "{colors.yellow}"
    padding: "0.08em 0.12em"
  notice:
    backgroundColor: "{colors.blue-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
  notice-error:
    backgroundColor: "{colors.red-wash}"
    textColor: "{colors.red}"
  notice-ok:
    backgroundColor: "{colors.green-wash}"
    textColor: "{colors.green}"
  tab:
    rounded: "{rounded.square}"
    padding: "8px 16px"
  tab-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page}"
  dialog:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "28px"
  auth-page:
    backgroundColor: "{colors.page}"
    rounded: "{rounded.square}"
    padding: "32px 24px"
---

# Design System: Checkmate

## Overview

**Creative North Star: "The Highlighted Draft"**

Checkmate looks like a student's printed draft after a pass with two highlighters and a biro. Text is blue-black on white. Pink and yellow sit behind the words at risk, percentages stand in the margin, and blue ink is for what you can do and for written notes. The marks come from the product itself: the same two colours carry the same two findings on the landing page and in a paid report.

There are two levels of volume. Marketing and account entry use whole fields of highlighter colour with very large, tight, heavy type. The signed-in app is quiet white paper ruled with ink, where the score and the marked sentences are the loudest things on screen. One typeface, square pages and flat surfaces hold the two together.

The only decorative motion is the pen: the marks on the landing sample sweep in once. Everything else moves only to answer an action.

**Key Characteristics:**
- Highlighter marks behind sentences, with each percentage in a margin column.
- Whole fields of yellow or pink on public and entry pages; white paper in the app.
- One family, Schibsted Grotesk, with weight and scale doing the work.
- Square pages and panels; only controls, notices and dialogs have a slight corner.
- Structure drawn with ink and grey rules, with no drop shadows.

## Colors

Two fluorescent highlighters and one biro on white paper, all read through blue-black ink.

### Primary
- **Biro Blue** (blue): Primary actions, links, focus outlines, the current-page underline, caret and form accents, and margin notes. Darkens to **Pressed Biro** (blue-dark) on hover.
- **Biro Wash** (blue-wash): Neutral notices, secondary-button hover, the active drop zone and the plan someone chose before signing up.

### Secondary
- **Highlighter Yellow** (yellow): Marks "possible" sentences in AI results and possible paraphrases in similarity results. Also the hero, pricing and account-entry fields, text selection, and the swipe behind "mate" in the wordmark.

### Tertiary
- **Highlighter Pink** (pink): Marks sentences likely to be flagged in AI results and possible direct copies in similarity results. Also the full field of the closing section on the landing page.

### Neutral
- **Blue-black Ink** (ink): Text, selected tabs and heavy structural rules.
- **Faded Ink** (ink-soft): Hints, table headings, secondary detail and disabled text.
- **Page White** (page): Pages, panels, plan grid, inputs and dialogs.
- **Desk Grey** (desk): Empty states, skeletons, the drop zone, disabled controls and tab hover.
- **Ruled Grey** (rule): Thin dividers between rows and columns.
- **Field Grey** (field-border): Input, secondary-button and drop-zone strokes.

### Status
- **Correction Red** (red) on **Red Wash** (red-wash): Errors and destructive actions.
- **Passed Green** (green) on **Green Wash** (green-wash): Success notices.

### Named Rules
**The Two Highlighters Rule.** Behind text in a report, pink is the stronger finding and yellow the weaker: likely and possible for AI, direct copy and paraphrase for similarity. Unmarked is human in the AI sample and common phrasing in similarity. Each view explains its colours in a key. Never swap them or add a third mark colour.

**The Biro Acts Rule.** Filled blue is the primary action. Blue text is a link or a margin note.

**The Ink On Highlighter Rule.** Text on yellow or pink is ink; hint text in the yellow hero becomes ink too.

## Typography

**Display Font:** Schibsted Grotesk (with system-ui, sans-serif)
**Body Font:** Schibsted Grotesk (with system-ui, sans-serif)

**Character:** A single newspaper-bred grotesque. Headlines are heavy, tight and left-set; running text is plain and open.

### Hierarchy
- **Display** (display): The landing headline, held to 13ch.
- **Headline** (headline): Landing section headings, held to 18ch.
- **Score** (score): The one overall percentage in a report or the landing's sample summary, with tabular figures.
- **Page title** (page-title): App and account-entry page headings. Empty-state and dialog headings drop to 22–24px.
- **Title** (title): Panel and report subheadings, and landing fact terms. Plan names are 22px.
- **Lede** (lede): Introductory copy, held to 60ch. Hero copy is 19px, rising to 22px from 820px, held to 46ch.
- **Sentence** (sentence): Marked report sentences. The landing hero sample is 16px at 1.6 below 820px and 20px at 1.7 above it; quotes on annotated pages run 19–27px.
- **Body** (body): Everything else. Answers, facts and report summaries hold to 65ch.
- **Button** (button): Button labels, in sentence case. Field labels share the 600 weight.
- **Hint** (hint): Help text and field hints. Keys, notes and source lines are 15px; table headings are 14px at 600.

### Named Rules
**The One Family Rule.** Hierarchy comes from size, weight and tracking in Schibsted Grotesk. Do not add a second face.

**The Aligned Figures Rule.** Scores, margin percentages and summary figures use tabular numerals; table figures do from 720px.

## Layout

Content sits in a centred column (1160px maximum) with a 20px gutter, set to the left. Forms and account pages use a narrower column (560px), account-entry pages 440px, and dialogs 520px or the viewport less 32px.

Landing sections breathe widely (64–112px above and below); consecutive white sections share one gap, so the second drops its top padding. At 820px the landing becomes asymmetric: the hero sets its copy and the draft at 6:7, with the headline overlapping the page; fact rows take a 280px term column and annotated-page rows a 200px note column. The hero copy sits low in its column, 150px above the bottom edge. The draft is sized to the viewport (its height less 80px, between 640px and 960px) and runs off the bottom of the field.

Below 820px everything is one column. Supporting copy and the free-scan line come before the hero action, which stays left at its natural width and overlaps the draft by 22px. The draft is inset 32px on the left, bleeds through the right gutter, shows the first three sentences and is capped at 560px. The public header tightens at 480px, where its actions stop wrapping, and again at 350px (14px gutter, 8px action gap, 10px button side padding).

The app is denser: 32px above, 80px below, a wrapping page head with 28px under it, and panels opened by an ink rule. Reports become main text plus a sticky 300px side column at 900px, with the score first on small screens. The similarity and AI views share this layout. Sentence rows keep a 52px percentage margin (44px in the narrow hero sample, 72px in the wide one).

Plans respond to their container, not the viewport: one column, then split cards from 520px, then three ruled columns from 780px. Below 720px tables become labelled stacked rows and the app navigation wraps to its own line.

## Elevation & Depth

The system is flat. It uses no drop shadows and no decorative gradients. Depth comes from paper on a coloured field, overlap, cropping, and tone: white pages on yellow, desk grey for vacant or inactive areas. Modal dialogs separate with a translucent ink backdrop (60%). Sticky headers are opaque white with a ruled-grey lower edge.

The one inset shadow draws the current-page underline, and the linear gradients behind sample marks are flat colour used to animate their width. Neither creates depth.

### Named Rules
**The Flat Paper Rule.** Separate surfaces with a field, a rule or an overlap. Do not lift them with a shadow.

## Shapes

Pages are square and controls are barely softened. Draft, annotated pages, plan grid, panels, empty states, tabs, drop zone and entry pages have no radius (0px). Buttons, inputs, notices and dialogs have a slight one (4px).

Rules carry the structure. A 2px ink rule opens a panel, list or table; a 1px ruled-grey line separates items inside it. Annotated sample pages carry the 2px ink rule around all four sides. Controls use a 1.5px stroke, and the drop zone a 2px dashed one. Marks hug their words and wrap cleanly across lines. Icons are few and drawn as 14-unit inline strokes (2.2 weight): a tick, a dash and a chevron.

### Named Rules
**The Square Page Rule.** Anything that stands for paper has square corners. Only things you operate, notices and dialogs take the 4px corner.

## Components

### Buttons
Plain, firm and easy to hit.
- **Shape:** Slight corner (4px), at least 44px tall, 10px by 20px padding.
- **Primary:** Biro blue with white text; pressed biro on hover.
- **Secondary:** Transparent with ink text and a field-grey stroke; biro wash and a blue stroke on hover.
- **Danger:** Transparent with red text and stroke; red wash on hover. Permanent deletion asks for confirmation in the row first.
- **Focus / Disabled:** 3px blue outline offset by 2px. Disabled buttons use desk grey, faded ink and a ruled-grey stroke. Colour changes take 0.15s. While working, the label says what is happening.

### Inputs / Fields
Label above, control, then an optional hint, 6px apart.
- **Style:** White, 1.5px field-grey stroke, 4px corner, at least 44px tall. Labels are 600 weight.
- **Focus:** Blue stroke with the 3px outline flush against it.
- **Disabled:** Desk grey with faded ink.
- **Drop zone:** Square, dashed and desk grey; blue stroke and biro wash while dragging.

### Cards / Containers
- **Plan grid:** One white square sheet with a ruled-grey border; plans are divided by rules, not separate cards. A plan chosen before sign-up fills its cell with biro wash on the signed-in plans page and says "The plan you chose" above its action; the wording carries the state along with the tint. Unavailable features are faded, struck through and given a dash.
- **Panels:** Open on white, started by a 2px ink rule with 24px above and 40px below the content.
- **Empty states:** Square desk-grey area with 48px by 24px padding, a short heading, explanation and action.
- **Dialogs:** White, 4px corner, 28px padding, no border, over the ink backdrop.

### Navigation
- **Public:** Sticky 64px white bar. Section links appear from 820px; sign in and the primary action stay.
- **App:** Sticky white bar with text links. The current page is bold with a 3px blue inset underline. Below 720px the links wrap beneath the wordmark and Sign out.
- **Links:** Navigation links underline on hover. In-text links are blue and underlined, thickening on hover. Navigation targets are at least 44px tall.
- **Tabs:** Square text tabs on a 2px ink rule. Selected is ink with white text; hover is desk grey.

### Notices
Slightly rounded wash panels (12px by 16px) in blue, red or green, placed beside the work they describe. Errors that can be fixed include the next action.

### Tables
Open and ruled, with no zebra striping or outer box. An ink rule sits under faded headings; grey rules divide rows.

### Wordmark
"Check" in plain ink and "mate" with a highlighter swipe, set at 19px and 800 weight. The swipe is yellow on white and white on the yellow entry page.

### Marked Sentence List
The signature. Each row is a bold tabular percentage in the margin and the sentence in open leading. The mark fills behind the words only and wraps with them. A text key names the colours and is present in the AI and similarity views; the similarity key also says what the percentages mean. Similarity rows add a faded 15px source line under the sentence. On the landing sample the marks sweep left to right once (0.9s, staggered 0.22s after 0.2s) with a strong ease-out, only when reduced motion is not requested.

### Annotated Page
A square white sheet outlined in 2px ink, padded 20px (32px by 48px from 820px). Its bold caption says the content is a sample from an invented essay. Grey rules divide the rows, and each pairs a blue 15px margin note, opened with bold words, with what it annotates: the score at its report size, a marked sentence or plain text. Notes sit in a 200px left column on wide screens and above their subject on narrow ones. The landing uses it for the report summary and for the before-and-after revision.

### Fact List
Plain term-and-description rows below an ink rule, divided in grey. Used for what does not need a sample.

## Do's and Don'ts

### Do:
- **Do** put marks behind the exact words at risk and pair each with its percentage.
- **Do** explain the mark colours in words wherever the AI report, similarity report or hero sample uses them.
- **Do** keep text on highlighter colours in ink.
- **Do** use a 2px ink rule to open a group and a 1px grey rule inside it.
- **Do** keep buttons, inputs, tabs and navigation targets at least 44px tall.
- **Do** state a chosen or current plan in words, never by tint alone.
- **Do** label sample reports and revisions as invented.
- **Do** keep smooth scrolling and the mark sweep behind the reduced-motion preference.

### Don't:
- **Don't** use drop shadows, decorative gradients or pills.
- **Don't** give pages, plan sheets, panels or tabs rounded corners.
- **Don't** use pink or yellow behind report text for anything but a finding.
- **Don't** replace the marked draft with a dark gradient hero and icon cards.
- **Don't** add a second typeface.
- **Don't** put yellow or pink fields behind signed-in pages; the app stays on white paper.
