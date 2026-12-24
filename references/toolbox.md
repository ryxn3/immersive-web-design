# Toolbox

Things outside this skill, mostly collected from kenisbuilding.com/resources (read 2026-12-23), with notes on use. Before installing or running anything here, tell the user what it is and ask. These are other people's projects and they change.

## Components to copy

| Source | Good for | Licence notes |
|---|---|---|
| React Bits, [reactbits.dev](https://reactbits.dev) | Animated text, backgrounds, 3D galleries, tilt cards | MIT plus Commons Clause: fine in a site, not for reselling the components |
| Motion Primitives, motion-primitives.com | Clean motion components for React | MIT |
| KokonutUI, [kokonutui.com](https://kokonutui.com) | Cards, buttons, AI-style inputs | MIT, with a paid Pro part |
| Watermelon UI, [ui.watermelon.sh](https://ui.watermelon.sh) | Landing page sections | MIT |
| Shaders, github.com/shader-effects-inc/shaders | 200+ WebGPU effects for React, Vue, Svelte and others (npm `shaders` 5.2.0) | MIT |
| ThreeUI, github.com/MengTo/threeui | 50 three.js pieces made by its community | MIT |
| Canvas UI, github.com/DavidHDev/canvas-ui | 38 canvas components, by the maker of React Bits | MIT plus Commons Clause: fine in a site, not for reselling the components |
| Bklit UI, ui.bklit.com | Interactive charts | Check on the site |

Restyle whatever you copy to the page's own type, colour and radius. Collections look like collections when several are used unchanged.

## Five that cover most of a site

Good first stops when a page needs more than this skill has ready. The first three are for React with Tailwind and shadcn; the last two work on any page. Install commands checked 2026-12-24.

| Site | Go there for | Add one piece |
|---|---|---|
| [React Bits](https://reactbits.dev) | Text that splits and shuffles, pixel and shader backgrounds, tilting cards, 3D galleries | `npx shadcn@latest add @react-bits/SplitText-TS-TW` (the ending picks JS or TS, CSS or TW) |
| [Watermelon UI](https://ui.watermelon.sh) | Calm, finished landing page sections and cards | `npx shadcn@latest add https://registry.watermelon.sh/r/card-split-accordian.json` |
| [KokonutUI](https://kokonutui.com) | Buttons, cards, and chat and AI inputs | `npx shadcn@latest add kokonut-labs/kokonutui/ai-tool-approval` |
| [Apache ECharts](https://echarts.apache.org) | Any chart, from bars to maps and 3D globes | `npm i echarts`, or the script tag under Charts below |
| [Anime.js](https://animejs.com) | Moving anything: timelines, drawn lines, staggered lists, scroll | `npm i animejs`, or the example below |

All three component sites also offer an MCP server, which lets an agent search and install pieces itself. That changes the user's setup, so ask before adding one.

Anime.js 5 without a build step. The words of version 3 (`anime({ targets })`) no longer work:

```html
<script type="module">
  import { animate, stagger, svg, onScroll } from 'https://cdn.jsdelivr.net/npm/animejs@5.1.0/+esm';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animate('.card', { translateY: [40, 0], opacity: [0, 1], delay: stagger(80), duration: 700, ease: 'outExpo' });
    animate(svg.createDrawable('.route'), { draw: ['0 0', '0 1'], duration: 900, ease: 'inOutQuad' });   // a line that draws itself
    animate('.train', { x: 600, autoplay: onScroll({ sync: true }) });                                    // moves with scrolling
  }
</script>
```

Take one or two pieces per page, not ten. A page made only of borrowed parts looks like the next page made of the same parts.

## Charts

ECharts (echarts.apache.org) covers nearly every type, plus 3D bars and globes through `echarts-gl`.

```html
<div id="chart" style="height:380px" role="img" aria-label="Bread sold per day. Saturday is highest with 410."></div>
<script src="https://cdn.jsdelivr.net/npm/echarts@6.1.0/dist/echarts.min.js"></script>
<script>
  const chart = echarts.init(document.getElementById('chart'), null, { renderer: 'svg' });
  chart.setOption({ textStyle: { fontFamily: 'inherit' }, grid: { left: 40, right: 10, top: 20, bottom: 30 }, tooltip: {},
    xAxis: { type: 'category', data: ['Thu', 'Fri', 'Sat', 'Sun'] }, yAxis: { type: 'value' },
    series: [{ type: 'bar', data: [220, 310, 410, 280], itemStyle: { color: '#c8401f' }, barWidth: '55%' }] });
  addEventListener('resize', () => chart.resize());
</script>
```

Give the main finding in words next to the chart. Choose 3D charts only when depth is real data, such as height on a globe. Otherwise 2D is easier to read.

## Sound

| Source | What it has |
|---|---|
| UI SFX, uisfx.com | Themed interface sounds with a prompt for adding them |
| Josh Comeau's button sounds, buttons.joshwcomeau.com | Recordings of real keys and switches, on GitHub |
| The Sounds Resource, sounds.spriters-resource.com | Sounds ripped from games. They belong to the game companies, so use them for private experiments only |

Off by default with a visible switch, quiet (volume around 0.2 to 0.3), under 150ms for clicks, and only on actions people take. Browsers block sound until the first click.

## Design and code tools

| Tool | What it does | How it's installed |
|---|---|---|
| Impeccable, github.com/pbakaus/impeccable | Commands to critique, polish and remove the generic look | `npx impeccable install` |
| awesome-design-md, github.com/VoltAgent/awesome-design-md | DESIGN.md files describing well-known brands' design systems | Copy one from getdesign.md into the project |
| Web design guidelines, github.com/vercel-labs/agent-skills | Reviews forms, buttons, focus and mobile layout | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines` |
| Chrome DevTools MCP, github.com/ChromeDevTools/chrome-devtools-mcp | Lets an agent measure load speed and trace performance | `claude mcp add chrome-devtools -- npx chrome-devtools-mcp@latest` |
| img2threejs, github.com/img2threejs/img2threejs | Rebuilds an object from a photo as three.js code | `npx --yes img2threejs@latest install` |
| AI website cloner, github.com/JCodesMore/ai-website-cloner-template | Rebuilds a page from its address. For your own sites or practice | See its README |
| Shader Skills, github.com/gokayfem/shader-skills | Teaches an agent to write shaders (MIT) | `npx skills add gokayfem/shader-skills` |
| World Taste, github.com/StarKnightt/world-taste | Taste rules for 3D worlds (MIT) | `npx skills add StarKnightt/world-taste` |
| SkillOpt, github.com/microsoft/SkillOpt | Improves skills by testing edits to them | See its README |

A DESIGN.md taken from a famous brand is for learning proportions and spacing. A finished site shouldn't pass for that brand.

## Inspiration

Mobbin (mobbin.com), Awwwards (awwwards.com/websites), Cosmos (cosmos.so/explore), Refero Styles (styles.refero.design), 60fps (60fps.design). See `design-direction.md` for 17 specific sites.
