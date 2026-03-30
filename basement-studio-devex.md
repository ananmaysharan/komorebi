[Home](https://basement.studio/)

[Services](https://basement.studio/services)

[Showcase](https://basement.studio/showcase)(25)

[People](https://basement.studio/people)

[Blog](https://basement.studio/blog)(27)

[Lab](https://basement.studio/lab)

Contact Us

Menu

Close \[ESC\]

# Creating Daylight \| The Devex

[Blog](https://basement.studio/blog#list)

Development

June 7, 2024Matías Perez, Matías Gonzalez

[Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-devex)[Share on X](https://twitter.com/intent/tweet?text=Check%20out%20%22Creating%20Daylight%20%7C%20The%20Devex%22%20from%20%40basementstudio%20&url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-devex)

* * *

Discover how we enhanced our development process for the Daylight project, from debugging tips to performance boosts maintaining a clean codebase. Meet you down below!

Welcome back to our [Daylight](https://daylightcomputer.com/) blog series! If you liked our [first post on creating those soft and warm shadows](https://basement.studio/blog/daylight-shadows), hold on to your seat. In this second part, we will share with you how we enhanced our dev experience for the Daylight project. We’ll talk about all sorts of topics, from the debugging experience to how we managed to keep the project smooth and clean, keeping an organized codebase. Let’s dive in 🫡.

## About debugging

If there's one golden rule we've learned, it would be to ensure quick and solid progress: you should **STOP** guessing. You need tools that give you detailed, quick, and accurate information to help you understand what’s happening, confirming your suspicions or proving you wrong.

In Daylight, we had three main goals to achieve: WebGL Scene, Animations, and HTML + WebGL integration. To tackle these, we created a set of tools to meet our needs:

- Debug state

- Leva + Mousetrap debug hotkeys

- Leverage the power of timeline visualization for animations


### Debug state

We believe that the debugging experience could be better than `console.log`-driven development. It should also be thin enough to be your first _fast_ alternative when facing an issue because, let's be honest, you'll always take the faster route in a rush.

Our take here was to hide the debug state behind a `?debug` param on the url, and a hook to listen to that state. This not only allows anyone to enable it without running the full dev environment but also enhances collaboration. Our designers can participate in the development process by tweaking Leva parameters, for example, making the final result even better.

```
1export const WebGLScene = () => {
2  const isDebug = useDebug()
3
4  return (
5    <>
6      {/* ...scene components... */}
7      {isDebug && <CameraHelper />}
8    </>
9  )
10}
```

### Leva + Mousetrap debug hotkeys

At first, our debug state of the app was accessible through URL parameters, and all of our debugging tools were displayed on the screen. But, it quickly became a mess due to the amount of space it occupied, making our dev environment look like some sort of spaceship cockpit, messing up the development experience. We needed a less annoying solution.

![Blog image](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F7f26b74375fe3b6db998bcabd2d61f65%2F1717776009-download-3.webp&w=3840&q=75)

> Splash art from [https://foundry.basement.studio/fonts/b-mecha](https://foundry.basement.studio/fonts/b-mecha)

We came up with the idea of hiding each debug tool behind a shortcut. This way, they stay out of sight when you don’t need them but close enough to bring them to you on those desperate debug sessions 😬. We also use Leva to manage and visualize the state of the enabled helpers so we keep them reachable to those who are not that involved in the project.

Here are some of them:

- (M): Set camera mode to “Main”, shows the scene as it is intended to be displayed

- (O): Set camera mode to “Orbit”, orbits around the shadow scene.

- (S): Set camera mode to “Shadow”, displays what the shadow camera sees and renders into the shadow render target.

- (SHIFT+S): Show the scene that is being used to render the shadows

- (D): Toggles information about the device

- (G): Toggles a 10x10 grid helper on the scene.

- (L): Toggles the shadow camera frustum box debugger.

- (C): Cicles between the cameras


### Visually debug animations

At basement we’ve been extensively using [GSAP](https://gsap.com/) to power our animations over the years. We found ourselves running into the same patterns over and over again, so [we built abstractions on top of it](https://github.com/basementstudio/scrollytelling). As the complexity of our work started to rise, we eventually felt the need to put into visuals all the timeline work we do on complex animations. Not only for debugging purposes, but also because it enables us to share it with the team and speak a common language for those who don’t necessarily know about GSAP. This motivated us to build an internal tool we call the **Visualizer**.

It initially started as part of the `@bsmnt/scrollytelling` library, but we noticed that a stand-alone version would also be useful for non-scrollytelling timelines. So we forked it, some UI refresh rounds after, and boom… look at this beauty.

We can plug any timeline into it, and it packs a handful of features:

- Displays an “After Effects”- like timeline visualization, with distinctive representations for animations ( [`gsap.to`](http://gsap.to/)), setters (`gsap.set`) and waypoints (a `@bsmnt/scrollytelling` library component).

- Gives you overall information about your animations, including total tweens and duration, total pixels in the case of [Scrolltrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) animations, ease type, relative tween progress and more.

- Integrates with our [scrollytelling library](https://github.com/basementstudio/scrollytelling) to help us identify bugs on tween creation side effects (Scrolltrigger timeline tweens relative durations being shrunk due to the addition of new ones).

- Features a “Web Inspector”-like hover to highlight animation target nodes.


## Performance improvements

### `importAfterInteractive until`

We aimed for the site to be fast, without any loading screens. To achieve this, a crucial technique is to initially load only what's necessary and delay the loading of non-essential scripts for later.

For example, the hero section has a `image sequence` that plays on scroll. It also has a component that uses `react-player`. We don’t want to load all that right away. Instead, we can wait until the page is fully interactive (i.e., all assets are loaded and the page is clickable).

```
1
2"use client"
3
4import { importAfterInteractive } from '~/components/dynamic'
5
6const HeroPlayer = importAfterInteractive(() => import('./hero-player'))
7
8export const Hero => (
9  <div>
10    <HeroPlayer />
11  </div>
12)
```

But, I want the users to see a hero section as soon as they enter the page, so we added a way to define a placeholder component while it loads:

```
1
2"use client"
3
4import { importAfterInteractive } from '~/components/dynamic'
5import heroPlaceholder from './hero-placeholder.webp'
6
7const HeroPlayer = importAfterInteractive(() => import('./hero-player'), {
8  placeholder: () => (
9    <Image fill sizes="100vw" src={heroPlaceholder} />
10  )
11})
12
13export const Hero => (
14  <div>
15    <HeroPlayer />
16  </div>
17)
```

This means that the user will see a background image immediately upon entering the page, and then the canvas interaction will start loading.

Let’s take a look at the `network tab`.

![Blog image](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F13937b42de35d14354eabcb416cc5ee6%2F3.webp&w=3840&q=75)

See all the requests that happen after the red line? Those are requests to load `webgl components`, modules like `react-video`, and the assets for the scroll sequence.

### Enable effects dynamically

The daylight site has a combination of effects that helps improve the page's narrative. However, not all the devices are powered by the best hardware out there. Plus, there’s a percentage of devices that will open your website on low battery, a state in which devices limit their hardware capacity in favor of power efficiency.

To maintain a decent performance on the site, we must turn off specific effects depending on the device. We use the following libraries to decide which effects to turn on/off:

- `react-device-detect`: This library uses a technique called user agent sniffing to detect device information.

- `detect-gpu`: Classifies GPUs based on their 3D rendering benchmark score.

- `react-use` \> `useBattery`: React sensor hook that tracks battery status.


### No blocking tasks

At one point in development, we noticed a substantial drop in FPS when navigating between pages. Once again, Chrome DevTools were a huge help.

Under the `Performance` tab, we identified that there was a significant amount of JS that was triggering [`Style and Layout recalculations`](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing) right after page navigation. Digging in, all the clues pointed to the same place, GSAP. The thing was that all of our section animations on the site were being instantiated simultaneously, causing a lag spike, especially on the navigation bar closing animation.

The workaround for this problem was to delay the creation of the GSAP tweens until all the "priority" animations had finished running. We created a thin wrapper for the `useGSAP` hook called `useNoBlockingGSAP` that subscribes to the GSAP execution for later.

```
1useNoBlockingGSAP(() => {
2  const tl = gsap.timeline()
3  tl.to('#foo', { x: 100 })
4}, [])
```

First, we categorize some animations as "high priority". These animations run during `page transitions`, such as when the navigation bar closes or the body changes its contents. Once these animations have finished running, all the GSAP hooks will start creating their animations, that needed to be created anyway, but now at a more convenient time.

### Offscreen Canvas

The [OffscreenCanvas API](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) offers a way to detach the canvas context rendering steps from the main thread, resulting in significant performance boosts depending on your use-case. Or it leaves more room on the main thread reserved for magic, depending on how you see it 😉.

We have a bunch of canvases for Image sequences, WebGL, and noise overlay. Some of them don’t need to be document-synchronized, and some of them do. We needed a way to quickly set them up without caring about resizing, device pixel ratio, offscreen setup, and state management. React hooks are your friends here.

```
1
2export const useCanvas2D = ({ offscreen = false, maxDpr = 2, options }) => {
3  const [canvasRef, _setCanvasRef] = useState(null)
4  const [ctx, setCtx] = useState(null)
5  const [dpr, setDpr] = useState(1)
6  /* 📦 react-use-measure */
7  const [setWrapperRef, { width, height }] = useMeasure()
8
9  useLayoutEffect(() => {
10    setDpr(Math.min(window.devicePixelRatio, maxDpr))
11  }, [width, height, maxDpr])
12
13  useEffect(() => {
14    ctx?.scale(dpr, dpr)
15  }, [dpr, ctx])
16
17  useEffect(() => {
18    if (!canvasRef) return
19
20    let canvas = canvasRef
21
22    const _ctx = canvas?.getContext('2d', options)
23
24    if (!_ctx) return
25
26    setCtx(_ctx)
27  }, [canvasRef])
28
29  const setCanvasRef = useCallback((canvas) => {
30    if (!canvas) return
31
32    if (offscreen && 'transferControlToOffscreen' in canvas) {
33      _setCanvasRef(canvas.transferControlToOffscreen())
34      return
35    }
36
37    _setCanvasRef(canvas)
38  }, [offscreen])
39
40  useEffect(() => {
41    if (!canvasRef) return
42
43    canvasRef.width = width * dpr
44    canvasRef.height = height * dpr
45
46  }, [canvasRef, width, height, dpr])
47
48  return [setCanvasRef, setWrapperRef, { ctx, dpr, width, height }]
49}
```

Here’s a [simple demo](https://codesandbox.io/p/devbox/daylight-post-use-canvas-example-gx745m?file=%2Fsrc%[%E2%80%A6]ebar%2522%253Atrue%252C%2522sidebarPanelSize%2522%253A15%257D) rocking OffscreenCanvas.

## Wrap it up!

We hope you found these insights into our development process both useful and inspiring. We’ve shared a bunch of tips and tricks that made our debugging process faster and more collaborative, improved our performance, and helped keep our codebase clean and organized.

That’s it for today. Stay tuned for more updates in our upcoming posts.

* * *

June 7, 2024Matías Perez, Matías Gonzalez

[Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-devex)[Share on X](https://twitter.com/intent/tweet?text=Check%20out%20%22Creating%20Daylight%20%7C%20The%20Devex%22%20from%20%40basementstudio%20&url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-devex)

## More from the blog

[![Whatever It Takes to Craft a Brand - Even a Long Flight](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2Fdc9c9a551d789dfe32660aabb0239f24%2Fhero.png&w=640&q=75)\\
\\
**Whatever It Takes to Craft a Brand - Even a Long Flight** \\
\\
July 14, 2025](https://basement.studio/post/whatever-it-takes-to-craft-a-brand-even-a-long-flight)

[![New Digital HQ — pt 1](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F018f5ba766e7d6132ff33c99f694ab88%2Fhero-website.png&w=640&q=75)\\
\\
**New Digital HQ — pt 1** \\
\\
May 20, 2025](https://basement.studio/post/new-digital-hq-pt-1)

[![Creating Daylight | The Shadows](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2Fd9278b4cb2b82e77f118563bab79897c%2Fshadows.webp&w=640&q=75)\\
\\
**Creating Daylight \| The Shadows** \\
\\
May 31, 2024](https://basement.studio/post/creating-daylight-or-the-shadows)

basement.studiobasement.studio

- [Home](https://basement.studio/)
- [Services](https://basement.studio/services)
- [Showcase(25)](https://basement.studio/showcase)
- [People](https://basement.studio/people)
- [Blog(27)](https://basement.studio/blog)
- [Lab](https://basement.studio/lab)
- Contact Us

Ready to tap into the basement vibe? Sign up for our newsletter and stay plugged into all the cool stuff we’re cooking up.

Roll Me In

[X (Twitter)](https://x.com/basementstudio), [Instagram](https://www.instagram.com/basementdotstudio), [GitHub](https://github.com/basementstudio), [LinkedIn](https://www.linkedin.com/company/basementstudio)

© basement.studio LLC 2026 all rights reserved

[X (Twitter)](https://x.com/basementstudio), [Instagram](https://www.instagram.com/basementdotstudio), [GitHub](https://github.com/basementstudio), [LinkedIn](https://www.linkedin.com/company/basementstudio)

© basement.studio LLC 2026 all rights reserved

CONTACT USclose

SEND MESSAGE →

[X (Twitter)](https://x.com/basementstudio), [Instagram](https://www.instagram.com/basementdotstudio), [GitHub](https://github.com/basementstudio)

[(hello@basement.studio)](mailto:hello@basement.studio)