# UX principles

58 rules, condensed and rewritten from the list at kenisbuilding.com/resources. Most screens need four or five. When building, apply them quietly. When reviewing, name the rule, the place and the fix.

## Layout and grouping
1. **Proximity.** Space inside a group is at most half the space between groups.
2. **Common region.** A shared box means "these belong together". One level of boxes, two at most.
3. **Chunking.** Split long numbers (cards 4-4-4-4). Accept pasted spaces and strip them yourself.
4. **Visual stability.** Reserve space for late content with `aspect-ratio` or fixed sizes. Layout shift (CLS) stays at 0.1 or below.
5. **Sticky headers.** Section titles stick in long lists, on a solid background.
6. **Illusion of completeness.** Cut the last card in a scrolling row in half, so people see there's more.
7. **Signifiers.** Handles, chevrons and small nudges show what can be done.
8. **Jakob's law.** Logo top left, cart top right. Break habits only for a big gain.
9. **Von Restorff.** One thing per view stands out. Two cancel out.
10. **Aesthetic-usability.** Good looks feel easier to use and also hide problems, so watch what people do.

## Choices and forms
11. **Hick's law.** Fewer options, or one marked as recommended.
12. **Recognition.** Show recent and common choices instead of relying on memory.
13. **Progressive disclosure.** Basics first, the rest behind "Advanced, 11 more". Two levels at most.
14. **Tesler's law.** The app does the hard part: city from postcode, card type from its digits.
15. **Postel's law.** Accept phone numbers and dates in any format, store one.
16. **Inline validation.** Tick rules off live. Show errors after leaving a field, never during the first typing. Tie them with `aria-describedby`.
17. **Feedforward.** Preview the result. Buttons say "Delete 3 files", never "OK".
18. **Poka-yoke.** For things that can't be undone, make people type the name first.
19. **User control.** For things that can, act at once and offer Undo for 4 to 10 seconds.

## Touch and pointer
20. **Fitts's law.** Targets at least 44px. Pad the hit area when the icon is small.
21. **Direct manipulation.** A dragged item follows the finger exactly. Offer a non-drag way too.
22. **Menu aim.** Allow diagonal movement towards a submenu, with about 300ms of grace.
23. **Hover delay.** First tooltip after 500 to 700ms, neighbours at once. Nothing essential in tooltips.
24. **Rubber banding.** Past the edge, resist and spring back.
25. **Inertia.** A flick keeps its speed and fades out.
26. **Scroll snap.** Carousels land on a whole card. Use `proximity` for content taller than the screen.
27. **Fling.** Close a sheet past 25% of its height or on a quick flick. Keep a close button.

## Waiting and feedback
28. **Doherty threshold.** Some reaction within 100ms, a result within 400ms.
29. **Spinner delay.** Wait 300ms before showing one, then keep it at least 500ms.
30. **Skeletons.** The page's shape for full-page loads. Under a second, show nothing.
31. **Labour illusion.** Name the real steps while they happen. Never fake work.
32. **System status.** Past 10 seconds show progress, an estimate and Cancel.
33. **Shape morphing.** The button becomes the spinner, then the tick. Block double submits.
34. **Odometer.** Roll only the digits that changed, in the direction of the change.
35. **Toast stacking.** Three visible at most, newest in front, pause on hover, `aria-live="polite"`.
36. **Change blindness.** Put feedback where people are looking, or lead the eye there.
37. **Exaggerated feedback.** Overshoot a little, on moments that matter.

## Moving between screens
38. **Spatial model.** Forward comes from the right and back returns there. Tabs don't slide.
39. **Shared element.** The card tapped grows into the next page.
40. **Origin awareness.** Menus and dialogs grow from what opened them.
41. **Object constancy.** Reordered rows slide to their new places.
42. **Common fate.** Things selected together move together.
43. **Scrim.** Dim behind modals: about 32% black on light pages, 60 to 75% on dark. None behind menus.
44. **Elevation.** Picked-up items scale to about 1.04 with a deeper shadow. On dark, lighten the surface too.
45. **Fast closing.** Closing takes half the time of opening, or less.

## Motion craft
46. **Snappy timing.** Most UI motion is 150 to 300ms.
47. **Slow in, slow out.** Ease out to arrive, ease in to leave.
48. **Frequency.** The more often it's used, the less it moves.
49. **Interruptible.** Motion can be reversed midway. Prefer transitions and springs to keyframes.
50. **Stagger.** 30 to 60ms apart, all in by about 300ms.
51. **Anticipation.** A small wind-up before big moves only.
52. **Follow through.** Loose parts settle a moment later.
53. **Arcs.** Long diagonal moves should curve.
54. **Squash and stretch.** For playful objects, never for text or numbers.
55. **Secondary action.** A smaller motion supports the main one.
56. **Solid drawing.** Depth through layered shadows and tilts of up to 10 to 15 degrees.

## Finishing
57. **Goal gradient.** Count what's already done, so progress doesn't start at zero.
58. **Peak-end.** Fix the worst step first, and end on something good.

## Questions for a review
- Does every click get a visible answer within 100ms?
- Can people undo, or do they get asked "are you sure?" too often?
- Does anything jump after loading?
- Do menus and dialogs open from their trigger and close faster than they open?
- Does each drag have a click or keyboard alternative?
- Are the usual things in the usual places?
