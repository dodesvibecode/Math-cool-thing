# Math Problem Solver

A free, open-source website that teaches math and solves problems. Type a problem, get every step explained, and jump to an interactive lesson for any step you're stuck on.

It follows the [British Columbia mathematics curriculum](https://curriculum.gov.bc.ca/curriculum/mathematics). Pick a grade (Basics, 10, 11, 12) under the solver to see what is covered. So far: Basics (expressions, linear equations), Grade 10 (linear functions, systems of equations by substitution or elimination, multiplying and factoring polynomials, prime factors/GCF/LCM, exponent laws, functions and relations, arithmetic sequences, primary trigonometric ratios) and Grade 11 inequalities. It runs entirely in your browser: no account, no server, and it works offline once loaded. The **Français** button at the top switches the whole site, steps and lessons included, to French (it always opens in English; problems are still typed with the English keywords shown in the examples).

## Try it

**Online:** https://dodesvibecode.github.io/Math-cool-thing/ (once GitHub Pages is switched on for this repo; see below)

**On your own computer:** you need [Node.js](https://nodejs.org) 20.19 or newer (22 is fine).

```bash
git clone https://github.com/dodesvibecode/Math-cool-thing.git
cd Math-cool-thing
npm install
npm start
```

Then open the address it prints (usually http://localhost:5173). It also prints a `Network:` address, which you can open on a phone or another computer on the same Wi-Fi, handy in a classroom.

## What you can type

- `2x + 3 = 11`, `3(x - 2) <= 9`, `2x + 3x`: equations, inequalities and expressions
- `y = 2x + 1; y = -x + 4`: a system (choose substitution or elimination)
- `line through (1,2) and (3,8)`: the line through two points
- `parallel to y = 2x + 1 through (4,3)` or `perpendicular to 3x+2y=6 through (4,3)`
- `(x+2)(x+3)` expands step by step; `factor x^2+5x+6` factors (common factors, trinomials, differences of squares)
- `prime factors of 360`, `gcf of 12 and 18`, `lcm of 4 and 6`
- `x^3 * x^4`, `(2x^2)^3`, `x^5 / x^2`, `2^-3`: exponent laws
- `f(x) = 2x + 3; f(4)` evaluates a function; `{(1,2),(2,3),(3,5)}` gives domain, range and the function test
- `arithmetic sequence 3, 7, 11, 15; term 20` or `a = 5, d = -2; sum 10`
- `right triangle opposite 3 adjacent 4`, `right triangle hypotenuse 10 angle 30`, `sin 30`
- Any line equation shows its slope-intercept, point-slope and general forms.

## Put it on the web for everyone

The site is plain static files, so it can be hosted anywhere for free.

- **GitHub Pages (already set up):** in the repo go to *Settings → Pages* and set *Source* to **GitHub Actions**. Every push to `main` then tests, builds and publishes the site automatically. (GitHub Pages needs a public repository, or a paid GitHub plan for a private one.)
- **Anywhere else** (Netlify, Cloudflare Pages, a school server): run `npm run build` and upload the `dist/` folder. It works from any address or sub-folder.

To check the production build on your own machine: `npm run build && npm run preview`.

## For developers

```bash
npm test      # unit tests
npm run e2e   # real-browser tests, including automated accessibility checks (first time: npx playwright install chromium)
```

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a step rule or a new topic. The design lives in `docs/superpowers/specs/` and the build plan in `docs/superpowers/plans/`.

Licence: MIT.
